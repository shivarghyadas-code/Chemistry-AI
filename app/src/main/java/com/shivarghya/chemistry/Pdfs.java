package com.shivarghya.chemistry;

import android.content.ContentResolver;
import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.pdf.PdfRenderer;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/**
 * The student's PDFs (answer sheets, question papers, any question), up to 1 GB each, kept on the phone.
 * A PDF picked with the file picker stays where it is (the app keeps permission to read it), so a 1 GB book
 * does not use 1 GB more space. A PDF shared from another app is copied into the app's private folder.
 * Pages are drawn on the phone with Android's PdfRenderer; only the pages the student picks are sent to the AI,
 * as pictures, so scanned books work too.
 *
 * index.json = [{id, name, uri, local, pages, size, time}]
 */
final class Pdfs {
    static final long MAX_BYTES = 1024L * 1024 * 1024;   // 1 GB
    /** a whole answer sheet (up to 30 pages) can be sent at once */
    static final int MAX_PAGES_PER_QUESTION = 30;
    static final int VIEW_SIDE = 1100;

    /** Sharper pictures for a few pages, smaller ones for many, so the request stays well under the AI's size limit. */
    static int sendSide(int pages) { return pages <= 10 ? 1568 : pages <= 20 ? 1400 : 1250; }
    static int sendQuality(int pages) { return pages <= 10 ? 82 : pages <= 20 ? 78 : 74; }

    interface Progress { void at(int percent); }

    private final Context ctx;
    private final File dir, index;
    // only one PDF is kept open at a time
    private String openId;
    private ParcelFileDescriptor openFd;
    private PdfRenderer openRenderer;

    Pdfs(Context c) {
        ctx = c.getApplicationContext();
        dir = new File(ctx.getFilesDir(), "pdfs");
        //noinspection ResultOfMethodCallIgnored
        dir.mkdirs();
        index = new File(dir, "index.json");
    }

    static boolean validId(String id) { return id != null && id.matches("d[0-9]{6,20}"); }

    // ------------------------------------------------------------------ library

    synchronized JSONArray list() {
        try {
            if (!index.exists()) return new JSONArray();
            return new JSONArray(new String(Chats.readAll(index), StandardCharsets.UTF_8));
        } catch (Exception e) {
            return new JSONArray();
        }
    }

    private synchronized void saveList(JSONArray a) {
        try (FileOutputStream out = new FileOutputStream(index)) {
            out.write(a.toString().getBytes(StandardCharsets.UTF_8));
        } catch (IOException ignored) { }
    }

    synchronized JSONObject get(String id) {
        JSONArray a = list();
        for (int i = 0; i < a.length(); i++) {
            JSONObject o = a.optJSONObject(i);
            if (o != null && id.equals(o.optString("id"))) return o;
        }
        return null;
    }

    synchronized void delete(String id) {
        if (!validId(id)) return;
        JSONObject e = get(id);
        if (id.equals(openId)) close();
        JSONArray a = list(), keep = new JSONArray();
        for (int i = 0; i < a.length(); i++) {
            JSONObject o = a.optJSONObject(i);
            if (o != null && !id.equals(o.optString("id"))) keep.put(o);
        }
        saveList(keep);
        //noinspection ResultOfMethodCallIgnored
        new File(dir, id + ".pdf").delete();
        if (e != null && !e.optBoolean("local")) {
            try {
                ctx.getContentResolver().releasePersistableUriPermission(Uri.parse(e.optString("uri")),
                        Intent.FLAG_GRANT_READ_URI_PERMISSION);
            } catch (Exception ignored) { }
        }
    }

    /**
     * Adds a PDF to the library and returns its entry.
     * @param canKeepLink true when the file came from the system file picker (its permission can be kept)
     */
    JSONObject add(Uri uri, boolean canKeepLink, Progress p) throws IOException {
        ContentResolver cr = ctx.getContentResolver();
        String name = "Document.pdf";
        long size = -1;
        try (Cursor c = cr.query(uri, new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE}, null, null, null)) {
            if (c != null && c.moveToFirst()) {
                int n = c.getColumnIndex(OpenableColumns.DISPLAY_NAME), s = c.getColumnIndex(OpenableColumns.SIZE);
                if (n >= 0 && !c.isNull(n)) name = c.getString(n);
                if (s >= 0 && !c.isNull(s)) size = c.getLong(s);
            }
        } catch (RuntimeException ignored) { }
        if (size > MAX_BYTES) throw new IOException("This PDF is " + mb(size) + ". The limit is 1 GB.");
        name = name.replaceAll("[\\r\\n\\t]", " ").trim();
        if (name.length() > 120) name = name.substring(0, 120);

        String id = "d" + System.currentTimeMillis();
        boolean local = true;
        int pages = -1;

        // 1. keep a link to the original file (no extra space used)
        if (canKeepLink) {
            try {
                cr.takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION);
                pages = countPages(cr.openFileDescriptor(uri, "r"));
                local = false;
            } catch (Exception e) {
                pages = -1;
            }
        }
        // 2. otherwise copy it into the app's private folder
        if (local) {
            File out = new File(dir, id + ".pdf");
            long free = dir.getUsableSpace();
            if (size > 0 && free < size + 100L * 1024 * 1024) {
                throw new IOException("Not enough free space on the phone to add this PDF (" + mb(size) + ").");
            }
            copy(cr, uri, out, size, p);
            try {
                pages = countPages(ParcelFileDescriptor.open(out, ParcelFileDescriptor.MODE_READ_ONLY));
            } catch (IOException | SecurityException e) {
                //noinspection ResultOfMethodCallIgnored
                out.delete();
                throw new IOException(e instanceof SecurityException
                        ? "This PDF is password-protected. Remove the password and try again."
                        : "This file could not be opened as a PDF.");
            }
            if (size <= 0) size = out.length();
        }
        if (pages <= 0) throw new IOException("This PDF has no pages.");

        JSONObject e;
        try {
            e = new JSONObject().put("id", id).put("name", name).put("uri", local ? "" : uri.toString())
                    .put("local", local).put("pages", pages).put("size", Math.max(size, 0)).put("time", System.currentTimeMillis());
        } catch (JSONException ex) {
            throw new IOException("Could not save the PDF.");
        }
        synchronized (this) {
            JSONArray a = list(), out = new JSONArray().put(e);
            for (int i = 0; i < a.length(); i++) out.put(a.opt(i));
            saveList(out);
        }
        return e;
    }

    private static int countPages(ParcelFileDescriptor fd) throws IOException {
        if (fd == null) throw new IOException("no file");
        try (PdfRenderer r = new PdfRenderer(fd)) {
            return r.getPageCount();
        }
    }

    private static void copy(ContentResolver cr, Uri uri, File out, long size, Progress p) throws IOException {
        long done = 0;
        int last = -1;
        try (InputStream in = cr.openInputStream(uri); OutputStream o = new FileOutputStream(out)) {
            if (in == null) throw new IOException("Could not open the PDF.");
            byte[] buf = new byte[1 << 20];
            int n;
            while ((n = in.read(buf)) > 0) {
                o.write(buf, 0, n);
                done += n;
                if (done > MAX_BYTES) throw new IOException("This PDF is bigger than 1 GB.");
                if (size > 0 && p != null) {
                    int pct = (int) (done * 100 / size);
                    if (pct != last) { last = pct; p.at(pct); }
                }
            }
        } catch (IOException e) {
            //noinspection ResultOfMethodCallIgnored
            out.delete();
            throw e;
        }
    }

    static String mb(long bytes) {
        if (bytes >= 1024L * 1024 * 1024) return String.format(java.util.Locale.ROOT, "%.2f GB", bytes / (1024.0 * 1024 * 1024));
        return String.format(java.util.Locale.ROOT, "%.1f MB", bytes / (1024.0 * 1024));
    }

    // ------------------------------------------------------------------ drawing pages

    private synchronized PdfRenderer renderer(String id) throws IOException {
        if (id.equals(openId) && openRenderer != null) return openRenderer;
        close();
        JSONObject e = get(id);
        if (e == null) throw new IOException("This PDF is not in your list any more.");
        ParcelFileDescriptor fd;
        try {
            fd = e.optBoolean("local")
                    ? ParcelFileDescriptor.open(new File(dir, id + ".pdf"), ParcelFileDescriptor.MODE_READ_ONLY)
                    : ctx.getContentResolver().openFileDescriptor(Uri.parse(e.optString("uri")), "r");
        } catch (Exception ex) {
            fd = null;
        }
        if (fd == null) {
            throw new IOException("Could not open \"" + e.optString("name") + "\". It may have been moved or deleted. "
                    + "Remove it from My PDFs and add it again.");
        }
        try {
            openRenderer = new PdfRenderer(fd);
        } catch (IOException | SecurityException ex) {
            try { fd.close(); } catch (IOException ignored) { }
            throw new IOException("Could not read this PDF.");
        }
        openFd = fd;
        openId = id;
        return openRenderer;
    }

    synchronized void close() {
        try { if (openRenderer != null) openRenderer.close(); } catch (Exception ignored) { }
        try { if (openFd != null) openFd.close(); } catch (Exception ignored) { }
        openRenderer = null;
        openFd = null;
        openId = null;
    }

    /** Draws one page (0-based) as a JPEG, with its longer side about maxSide pixels. */
    synchronized byte[] page(String id, int index, int maxSide, int quality) throws IOException {
        PdfRenderer r = renderer(id);
        if (index < 0 || index >= r.getPageCount()) throw new IOException("There is no page " + (index + 1) + ".");
        try (PdfRenderer.Page pg = r.openPage(index)) {
            int w = pg.getWidth(), h = pg.getHeight();
            float s = maxSide / (float) Math.max(w, h);
            int bw = Math.max(1, Math.round(w * s)), bh = Math.max(1, Math.round(h * s));
            Bitmap b = Bitmap.createBitmap(bw, bh, Bitmap.Config.ARGB_8888);
            b.eraseColor(Color.WHITE);
            pg.render(b, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY);
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            b.compress(Bitmap.CompressFormat.JPEG, quality, out);
            b.recycle();
            return out.toByteArray();
        }
    }
}
