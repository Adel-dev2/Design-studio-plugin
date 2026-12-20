param(
  [Parameter(Mandatory=$true)][string]$InputPath,
  [Parameter(Mandatory=$true)][string]$OutputPath,
  [ValidateSet("dark","light")][string]$BgMode = "dark",
  [int]$Threshold = 26,
  [int]$FeatherRange = 18,
  [switch]$SeedBottomEdge
)
Add-Type -AssemblyName System.Drawing
$code = @"
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Collections.Generic;
using System.Runtime.InteropServices;

public static class Cutout {
    public static string Process(string inPath, string outPath, bool isDark, int threshold, int feather, bool seedBottom) {
        Bitmap src = new Bitmap(inPath);
        int w = src.Width, h = src.Height;
        Bitmap dst = new Bitmap(w, h, PixelFormat.Format32bppArgb);
        Rectangle rect = new Rectangle(0, 0, w, h);
        BitmapData sd = src.LockBits(rect, ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
        BitmapData dd = dst.LockBits(rect, ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);
        int stride = Math.Abs(sd.Stride);
        byte[] buf = new byte[stride * h];
        Marshal.Copy(sd.Scan0, buf, 0, buf.Length);
        src.UnlockBits(sd);

        // Compute background match score per pixel
        bool[] isBg = new bool[w * h];
        byte[] visited = new byte[w * h];
        Queue<int> q = new Queue<int>();

        Func<int, int> dist = (idx) => {
            int o = idx * 4;
            int b = buf[o], g = buf[o+1], r = buf[o+2];
            double lum = 0.299 * r + 0.587 * g + 0.114 * b;
            return isDark ? (int)Math.Round(lum) : (int)Math.Round(255.0 - lum);
        };

        // Seed from outer edges (top, left, right, optionally bottom)
        Action<int, int> trySeed = (x, y) => {
            int i = y * w + x;
            if (visited[i] == 0 && dist(i) <= threshold) {
                visited[i] = 1; isBg[i] = true; q.Enqueue(i);
            }
        };
        for (int x = 0; x < w; x++) {
            trySeed(x, 0);
            if (seedBottom) trySeed(x, h - 1);
        }
        for (int y = 0; y < h; y++) {
            trySeed(0, y);
            trySeed(w - 1, y);
        }

        while (q.Count > 0) {
            int i = q.Dequeue();
            int x = i % w, y = i / w;
            if (x > 0) { int n = i - 1; if (visited[n] == 0 && dist(n) <= threshold) { visited[n] = 1; isBg[n] = true; q.Enqueue(n); } }
            if (x < w - 1) { int n = i + 1; if (visited[n] == 0 && dist(n) <= threshold) { visited[n] = 1; isBg[n] = true; q.Enqueue(n); } }
            if (y > 0) { int n = i - w; if (visited[n] == 0 && dist(n) <= threshold) { visited[n] = 1; isBg[n] = true; q.Enqueue(n); } }
            if (y < h - 1) { int n = i + w; if (visited[n] == 0 && dist(n) <= threshold) { visited[n] = 1; isBg[n] = true; q.Enqueue(n); } }
        }

        // Write output with 1-2px anti-aliased edge feather touching background
        long opaque = 0, trans = 0;
        for (int y = 0; y < h; y++) {
            for (int x = 0; x < w; x++) {
                int i = y * w + x;
                int o = i * 4;
                if (isBg[i]) {
                    buf[o + 3] = 0;
                    trans++;
                } else {
                    // Check if neighbor is bg for gentle feather
                    bool edge = (x > 0 && isBg[i-1]) || (x < w-1 && isBg[i+1]) || (y > 0 && isBg[i-w]) || (y < h-1 && isBg[i+w]);
                    int d = dist(i);
                    if (edge && d < threshold + feather) {
                        double a = Math.Max(0.0, Math.Min(1.0, (double)(d - threshold * 0.5) / (feather + threshold * 0.5)));
                        buf[o + 3] = (byte)Math.Round(a * 255.0);
                    } else {
                        buf[o + 3] = 255;
                    }
                    opaque++;
                }
            }
        }
        Marshal.Copy(buf, 0, dd.Scan0, buf.Length);
        dst.UnlockBits(dd);
        dst.Save(outPath, ImageFormat.Png);
        dst.Dispose();
        src.Dispose();
        double pct = 100.0 * opaque / (opaque + trans);
        return string.Format("Saved {0} ({1}x{2}) opaque={3:F1}%", outPath, w, h, pct);
    }
}
"@
Add-Type -TypeDefinition $code -ReferencedAssemblies System.Drawing -ErrorAction SilentlyContinue
$isDark = ($BgMode -eq "dark")
$res = [Cutout]::Process($InputPath, $OutputPath, $isDark, $Threshold, $FeatherRange, [bool]$SeedBottomEdge)
Write-Output $res
