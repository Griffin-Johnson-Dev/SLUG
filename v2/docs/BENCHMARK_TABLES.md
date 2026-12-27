# Benchmark tables: raw measurements

Generated from the published comparison result JSON files. Times (ms) are medians, peak RSS is sampled KiB, and byte counts are literal. Failed programs receive no timing. Interpreter artifact fields may refer to source entry files, not standalone native executables. See [exact fixtures](BENCHMARK_SOURCES.zip), [methodology](BENCHMARK_METHODOLOGY.md), and [full report](RELEASE_COMPARISON.md).

## Current E494 original

7 timing repetitions; 3 measured builds. Missing peer tools: Rust, Go, Zig safe, Nim checked.

| Workload | Configuration | Status | Wall ms | CPU ms | Peak RSS KiB | Build ms | Artifact/entry B | Source B |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Startup / seed+1 | SLUG 2.1.0 E494 | pass | 0.920 | 0.327 | N/A | 19.124 | 6,199 | 33 |
| Startup / seed+1 | SLUG 2.0.0 | fail | — | — | — | — | — | 33 |
| Startup / seed+1 | SLUG 1.0.2 | pass | 1.704 | 1.407 | 692 | 851.145 | 35,944 | 33 |
| Startup / seed+1 | C | pass | 2.484 | 1.378 | 88 | 66.295 | 14,488 | 297 |
| Startup / seed+1 | C static | pass | 2.225 | 0.797 | 240 | 109.025 | 795,072 | 297 |
| Startup / seed+1 | C++ | pass | 3.041 | 2.913 | 1,312 | 617.315 | 14,488 | 213 |
| Startup / seed+1 | Python | pass | 33.144 | 32.783 | 6,020 | N/A | 191 | 191 |
| Startup / seed+1 | JavaScript | pass | 94.874 | 108.734 | 38,288 | N/A | 154 | 154 |
| Integer recurrence | SLUG 2.1.0 E494 | pass | 1.513 | 0.855 | 24 | 19.265 | 7,201 | 170 |
| Integer recurrence | SLUG 2.0.0 | fail | — | — | — | — | — | 170 |
| Integer recurrence | SLUG 1.0.2 | pass | 1133.697 | 1132.078 | 688 | 36385.299 | 36,256 | 170 |
| Integer recurrence | C | pass | 57.081 | 54.038 | 628 | 101.245 | 14,488 | 515 |
| Integer recurrence | C static | pass | 52.199 | 50.474 | 828 | 323.183 | 795,072 | 515 |
| Integer recurrence | C++ | pass | 56.175 | 55.702 | 1,664 | 616.685 | 14,488 | 431 |
| Integer recurrence | Python | pass | 1533.764 | 1529.846 | 6,036 | N/A | 303 | 303 |
| Integer recurrence | JavaScript | pass | 205.182 | 215.666 | 41,768 | N/A | 316 | 316 |
| Prime sieve | SLUG 2.1.0 E494 | pass | 18.452 | 18.090 | 7,844 | 14.297 | 11,488 | 363 |
| Prime sieve | SLUG 2.0.0 | fail | — | — | — | — | — | 363 |
| Prime sieve | SLUG 1.0.2 | pass | 1644.179 | 1641.701 | 16,340 | 1193.848 | 45,056 | 363 |
| Prime sieve | C | pass | 24.638 | 24.263 | 8,452 | 64.859 | 14,504 | 733 |
| Prime sieve | C static | pass | 16.905 | 16.605 | 8,640 | 148.112 | 795,072 | 733 |
| Prime sieve | C++ | pass | 26.102 | 25.437 | 9,484 | 793.159 | 14,616 | 607 |
| Prime sieve | Python | pass | 514.597 | 507.751 | 13,848 | N/A | 379 | 379 |
| Prime sieve | JavaScript | pass | 194.732 | 222.743 | 50,912 | N/A | 449 | 449 |
| Histogram | SLUG 2.1.0 E494 | pass | 1.463 | 0.702 | 40 | 15.120 | 19,068 | 385 |
| Histogram | SLUG 2.0.0 | fail | — | — | — | — | — | 385 |
| Histogram | SLUG 1.0.2 | pass | 358.768 | 357.429 | 648 | 35511.813 | 45,200 | 385 |
| Histogram | C | pass | 14.632 | 14.186 | 696 | 76.211 | 14,504 | 779 |
| Histogram | C static | pass | 15.058 | 14.783 | 832 | 269.424 | 795,072 | 779 |
| Histogram | C++ | pass | 16.145 | 15.793 | 1,660 | 689.352 | 14,600 | 653 |
| Histogram | Python | pass | 490.780 | 490.006 | 6,080 | N/A | 405 | 405 |
| Histogram | JavaScript | pass | 110.039 | 123.899 | 42,340 | N/A | 479 | 479 |
| Merge sort | SLUG 2.1.0 E494 | pass | 21.027 | 20.569 | 1,608 | 27.224 | 24,495 | 1,270 |
| Merge sort | SLUG 2.0.0 | fail | — | — | — | — | — | 1,270 |
| Merge sort | SLUG 1.0.2 | pass | 790.950 | 785.656 | 3,852 | 44355.853 | 58,032 | 1,270 |
| Merge sort | C | pass | 14.815 | 14.450 | 2,208 | 144.126 | 14,512 | 1,946 |
| Merge sort | C static | pass | 17.023 | 16.377 | 2,392 | 276.494 | 795,072 | 1,946 |
| Merge sort | C++ | pass | 16.379 | 16.131 | 3,236 | 744.629 | 14,616 | 1,778 |
| Merge sort | Python | pass | 631.325 | 630.938 | 10,856 | N/A | 1,083 | 1,083 |
| Merge sort | JavaScript | pass | 141.051 | 179.598 | 47,484 | N/A | 1,385 | 1,385 |
| Matrix multiply | SLUG 2.1.0 E494 | pass | 4.498 | 3.841 | 352 | 21.888 | 21,685 | 713 |
| Matrix multiply | SLUG 2.0.0 | fail | — | — | — | — | — | 713 |
| Matrix multiply | SLUG 1.0.2 | pass | 1070.873 | 1067.981 | 1,336 | 1812.332 | 49,840 | 713 |
| Matrix multiply | C | pass | 3.805 | 3.565 | 988 | 99.440 | 14,504 | 1,231 |
| Matrix multiply | C static | pass | 2.745 | 2.433 | 1,136 | 114.858 | 795,072 | 1,231 |
| Matrix multiply | C++ | pass | 7.464 | 7.045 | 1,980 | 847.193 | 14,608 | 1,063 |
| Matrix multiply | Python | pass | 1026.385 | 1022.960 | 6,364 | N/A | 606 | 606 |
| Matrix multiply | JavaScript | pass | 229.099 | 240.603 | 45,116 | N/A | 794 | 794 |
| Trapping rainwater | SLUG 2.1.0 E494 | pass | 11.297 | 10.656 | 7,856 | 21.129 | 20,816 | 628 |
| Trapping rainwater | SLUG 2.0.0 | fail | — | — | — | — | — | 628 |
| Trapping rainwater | SLUG 1.0.2 | pass | 2335.283 | 2330.918 | 16,344 | 43855.285 | 45,352 | 628 |
| Trapping rainwater | C | pass | 22.370 | 22.015 | 8,452 | 80.328 | 14,504 | 1,130 |
| Trapping rainwater | C static | pass | 19.340 | 19.068 | 8,640 | 174.254 | 795,072 | 1,130 |
| Trapping rainwater | C++ | pass | 27.460 | 27.212 | 9,504 | 453.285 | 14,608 | 1,004 |
| Trapping rainwater | Python | pass | 672.438 | 671.790 | 13,904 | N/A | 590 | 590 |
| Trapping rainwater | JavaScript | pass | 215.187 | 237.072 | 52,596 | N/A | 750 | 750 |
| Floating-point kernel | SLUG 2.1.0 E494 | pass | 2.260 | 1.905 | 28 | 14.155 | 7,900 | 239 |
| Floating-point kernel | SLUG 2.0.0 | fail | — | — | — | — | — | 239 |
| Floating-point kernel | SLUG 1.0.2 | pass | 291.818 | 291.097 | 640 | 829.562 | 40,592 | 239 |
| Floating-point kernel | C | pass | 5.421 | 4.810 | 628 | 85.494 | 14,488 | 630 |
| Floating-point kernel | C static | pass | 6.647 | 5.907 | 828 | 108.813 | 795,072 | 630 |
| Floating-point kernel | C++ | pass | 7.046 | 6.806 | 1,660 | 403.008 | 14,488 | 546 |
| Floating-point kernel | Python | pass | 824.197 | 819.689 | 6,064 | N/A | 356 | 356 |
| Floating-point kernel | JavaScript | pass | 87.051 | 120.296 | 42,160 | N/A | 404 | 404 |
| File scan | SLUG 2.1.0 E494 | pass | 3.477 | 3.085 | 4,136 | 24.014 | 16,906 | 194 |
| File scan | SLUG 2.0.0 | fail | — | — | — | — | — | 194 |
| File scan | SLUG 1.0.2 | pass | 723.540 | 723.321 | 8,832 | 1211.722 | 41,352 | 194 |
| File scan | C | pass | 28.213 | 28.014 | 4,804 | 173.174 | 14,552 | 848 |
| File scan | C static | pass | 42.917 | 42.136 | 4,884 | 141.380 | 803,264 | 848 |
| File scan | C++ | pass | 75.892 | 74.653 | 5,948 | 580.223 | 14,656 | 624 |
| File scan | Python | pass | 940.670 | 940.019 | 10,108 | N/A | 298 | 298 |
| File scan | JavaScript | pass | 209.124 | 222.274 | 46,256 | N/A | 343 | 343 |

## Current E494 practical

7 timing repetitions; 3 measured builds. Missing peer tools: Rust, Go, Zig safe, Nim checked.

| Workload | Configuration | Status | Wall ms | CPU ms | Peak RSS KiB | Build ms | Artifact/entry B | Source B |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Graph BFS | SLUG 2.1.0 E494 | pass | 17.961 | 17.280 | 1,612 | 32.335 | 24,013 | 675 |
| Graph BFS | SLUG 2.0.0 | fail | — | — | — | — | — | 675 |
| Graph BFS | SLUG 1.0.2 | pass | 387.889 | 387.373 | 3,900 | 2712.862 | 49,768 | 675 |
| Graph BFS | C | pass | 7.132 | 6.608 | 2,200 | 80.736 | 14,504 | 1,164 |
| Graph BFS | C static | pass | 4.776 | 4.384 | 2,388 | 141.922 | 795,072 | 1,164 |
| Graph BFS | C++ | pass | 10.300 | 10.031 | 3,232 | 711.831 | 14,608 | 996 |
| Graph BFS | Python | pass | 260.648 | 260.168 | 10,764 | N/A | 584 | 584 |
| Graph BFS | JavaScript | pass | 179.028 | 197.351 | 46,384 | N/A | 747 | 747 |
| Hash counting | SLUG 2.1.0 E494 | pass | 6.796 | 6.007 | 2,096 | 40.023 | 23,738 | 779 |
| Hash counting | SLUG 2.0.0 | fail | — | — | — | — | — | 779 |
| Hash counting | SLUG 1.0.2 | fail | — | — | — | — | — | 779 |
| Hash counting | C | pass | 8.657 | 8.174 | 2,680 | 111.557 | 14,504 | 1,300 |
| Hash counting | C static | pass | 6.779 | 6.359 | 2,872 | 234.596 | 795,072 | 1,300 |
| Hash counting | C++ | pass | 8.585 | 8.425 | 3,724 | 526.000 | 14,608 | 1,132 |
| Hash counting | Python | pass | 179.528 | 179.275 | 10,028 | N/A | 663 | 663 |
| Hash counting | JavaScript | pass | 184.850 | 207.167 | 47,272 | N/A | 855 | 855 |
| RLE encode | SLUG 2.1.0 E494 | pass | 11.449 | 11.142 | 4,832 | 24.319 | 25,289 | 1,030 |
| RLE encode | SLUG 2.0.0 | fail | — | — | — | — | — | 1,030 |
| RLE encode | SLUG 1.0.2 | pass | 1446.757 | 1446.265 | 24,224 | 46737.443 | 54,096 | 1,030 |
| RLE encode | C | pass | 11.629 | 11.328 | 5,408 | 209.402 | 14,504 | 1,633 |
| RLE encode | C static | pass | 9.702 | 9.477 | 5,600 | 397.212 | 795,072 | 1,633 |
| RLE encode | C++ | pass | 20.967 | 20.741 | 13,416 | 819.676 | 14,608 | 1,423 |
| RLE encode | Python | pass | 297.275 | 296.871 | 17,868 | N/A | 823 | 823 |
| RLE encode | JavaScript | pass | 195.781 | 222.350 | 49,296 | N/A | 1,075 | 1,075 |
| Text tokenization | SLUG 2.1.0 E494 | pass | 20.022 | 18.708 | 4,128 | 30.383 | 9,290 | 598 |
| Text tokenization | SLUG 2.0.0 | fail | — | — | — | — | — | 598 |
| Text tokenization | SLUG 1.0.2 | pass | 1627.105 | 1619.949 | 8,960 | 3762.445 | 49,720 | 598 |
| Text tokenization | C | pass | 18.864 | 18.478 | 4,776 | 82.761 | 14,552 | 1,421 |
| Text tokenization | C static | pass | 15.098 | 14.553 | 4,884 | 191.081 | 803,264 | 1,421 |
| Text tokenization | C++ | pass | 31.983 | 29.997 | 5,948 | 807.921 | 14,656 | 1,197 |
| Text tokenization | Python | pass | 1032.124 | 1029.942 | 10,160 | N/A | 613 | 613 |
| Text tokenization | JavaScript | pass | 152.611 | 168.872 | 46,536 | N/A | 792 | 792 |
| Triangle rasterization | SLUG 2.1.0 E494 | pass | 8.971 | 8.598 | 640 | 38.637 | 23,969 | 1,425 |
| Triangle rasterization | SLUG 2.0.0 | fail | — | — | — | — | — | 1,425 |
| Triangle rasterization | SLUG 1.0.2 | fail | — | — | — | — | — | 1,425 |
| Triangle rasterization | C | pass | 4.693 | 4.385 | 1,228 | 183.129 | 14,504 | 2,251 |
| Triangle rasterization | C static | pass | 4.929 | 4.657 | 1,416 | 400.124 | 795,072 | 2,251 |
| Triangle rasterization | C++ | pass | 9.598 | 9.322 | 2,272 | 894.131 | 14,608 | 2,125 |
| Triangle rasterization | Python | pass | 1362.260 | 1356.221 | 6,772 | N/A | 1,225 | 1,225 |
| Triangle rasterization | JavaScript | pass | 145.955 | 194.049 | 46,392 | N/A | 1,687 | 1,687 |

## Archived E450 original

21 timing repetitions; 3 measured builds. Missing peer tools: none.

| Workload | Configuration | Status | Wall ms | CPU ms | Peak RSS KiB | Build ms | Artifact/entry B | Source B |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Startup / seed+1 | SLUG candidate | pass | 0.655 | 0.276 | N/A | 11.684 | 6,130 | 33 |
| Startup / seed+1 | SLUG baseline | pass | 0.655 | 0.276 | N/A | 11.822 | 6,130 | 33 |
| Startup / seed+1 | Rust | pass | 2.067 | 1.855 | 792 | 285.977 | 346,096 | 220 |
| Startup / seed+1 | C | pass | 1.461 | 1.263 | 312 | 75.797 | 14,488 | 297 |
| Startup / seed+1 | C static | pass | 1.150 | 0.894 | 236 | 176.729 | 795,072 | 297 |
| Startup / seed+1 | C++ | pass | 3.742 | 3.456 | 1,564 | 609.347 | 14,488 | 213 |
| Startup / seed+1 | Go | pass | 3.076 | 2.911 | 1,752 | 216.461 | 1,613,984 | 196 |
| Startup / seed+1 | Python | pass | 22.789 | 22.546 | 6,012 | N/A | 191 | 191 |
| Startup / seed+1 | JavaScript | pass | 126.327 | 139.701 | 38,296 | N/A | 154 | 154 |
| Startup / seed+1 | Zig safe | pass | 1.826 | 1.554 | 404 | 5368.014 | 252,608 | 972 |
| Startup / seed+1 | Nim checked | pass | 1.652 | 1.478 | 88 | 1249.336 | 68,360 | 90 |
| Integer recurrence | SLUG candidate | pass | 1.781 | 0.936 | 28 | 20.337 | 7,132 | 170 |
| Integer recurrence | SLUG baseline | pass | 1.781 | 0.936 | 28 | 14.097 | 7,132 | 170 |
| Integer recurrence | Rust | pass | 52.302 | 51.784 | 1,076 | 241.948 | 346,336 | 451 |
| Integer recurrence | C | pass | 47.256 | 46.920 | 668 | 81.920 | 14,488 | 515 |
| Integer recurrence | C static | pass | 44.757 | 44.264 | 828 | 116.374 | 795,072 | 515 |
| Integer recurrence | C++ | pass | 47.594 | 46.943 | 1,668 | 654.501 | 14,488 | 431 |
| Integer recurrence | Go | pass | 60.617 | 61.614 | 2,300 | 252.240 | 1,613,984 | 395 |
| Integer recurrence | Python | pass | 1367.087 | 1343.035 | 6,036 | N/A | 303 | 303 |
| Integer recurrence | JavaScript | pass | 186.218 | 201.305 | 41,748 | N/A | 316 | 316 |
| Integer recurrence | Zig safe | pass | 50.081 | 49.650 | 1,116 | 5787.296 | 253,024 | 1,194 |
| Integer recurrence | Nim checked | pass | 47.420 | 46.914 | 732 | 1192.825 | 68,360 | 260 |
| Prime sieve | SLUG candidate | pass | 19.072 | 17.903 | 7,844 | 18.933 | 11,396 | 363 |
| Prime sieve | SLUG baseline | pass | 19.072 | 17.903 | 7,844 | 25.388 | 11,396 | 363 |
| Prime sieve | Rust | pass | 20.889 | 17.958 | 8,896 | 250.642 | 346,640 | 650 |
| Prime sieve | C | pass | 19.834 | 19.621 | 8,448 | 103.940 | 14,504 | 733 |
| Prime sieve | C static | pass | 19.570 | 17.578 | 8,644 | 131.477 | 795,072 | 733 |
| Prime sieve | C++ | pass | 23.529 | 22.932 | 9,484 | 659.010 | 14,616 | 607 |
| Prime sieve | Go | pass | 23.646 | 27.419 | 10,544 | 215.997 | 1,613,984 | 544 |
| Prime sieve | Python | pass | 422.027 | 421.589 | 13,844 | N/A | 379 | 379 |
| Prime sieve | JavaScript | pass | 161.120 | 193.176 | 51,708 | N/A | 449 | 449 |
| Prime sieve | Zig safe | pass | 18.918 | 18.623 | 8,876 | 5708.629 | 252,904 | 1,503 |
| Prime sieve | Nim checked | pass | 19.515 | 19.180 | 8,548 | 1069.424 | 72,456 | 377 |
| Histogram | SLUG candidate | pass | 1.208 | 0.727 | 36 | 18.726 | 18,976 | 385 |
| Histogram | SLUG baseline | pass | 1.641 | 0.711 | 40 | 19.564 | 18,976 | 385 |
| Histogram | Rust | pass | 21.931 | 21.587 | 1,080 | 254.377 | 346,680 | 714 |
| Histogram | C | pass | 20.134 | 19.110 | 696 | 72.090 | 14,504 | 779 |
| Histogram | C static | pass | 18.803 | 18.440 | 828 | 122.400 | 795,072 | 779 |
| Histogram | C++ | pass | 18.454 | 18.092 | 1,736 | 593.416 | 14,600 | 653 |
| Histogram | Go | pass | 21.391 | 22.194 | 2,312 | 212.810 | 1,613,984 | 585 |
| Histogram | Python | pass | 579.270 | 575.485 | 6,080 | N/A | 405 | 405 |
| Histogram | JavaScript | pass | 127.978 | 147.244 | 42,232 | N/A | 479 | 479 |
| Histogram | Zig safe | pass | 20.826 | 20.398 | 1,064 | 5419.072 | 253,080 | 1,563 |
| Histogram | Nim checked | pass | 21.131 | 20.202 | 736 | 1584.467 | 72,456 | 434 |
| Merge sort | SLUG candidate | pass | 25.953 | 25.605 | 1,612 | 28.162 | 24,375 | 1,270 |
| Merge sort | SLUG baseline | pass | 31.592 | 31.165 | 1,604 | 27.700 | 24,304 | 1,270 |
| Merge sort | Rust | pass | 18.064 | 17.063 | 2,648 | 304.375 | 347,664 | 1,967 |
| Merge sort | C | pass | 18.721 | 18.505 | 2,204 | 126.127 | 14,512 | 1,946 |
| Merge sort | C static | pass | 19.623 | 19.381 | 2,396 | 172.687 | 795,072 | 1,946 |
| Merge sort | C++ | pass | 22.787 | 22.324 | 3,236 | 672.968 | 14,616 | 1,778 |
| Merge sort | Go | pass | 23.133 | 23.677 | 3,880 | 222.034 | 1,613,984 | 1,629 |
| Merge sort | Python | pass | 735.960 | 735.186 | 10,844 | N/A | 1,083 | 1,083 |
| Merge sort | JavaScript | pass | 187.343 | 226.841 | 47,624 | N/A | 1,385 | 1,385 |
| Merge sort | Zig safe | pass | 20.223 | 19.617 | 2,628 | 5157.277 | 253,912 | 2,915 |
| Merge sort | Nim checked | pass | 26.478 | 26.244 | 2,300 | 1362.308 | 72,456 | 1,276 |
| Matrix multiply | SLUG candidate | pass | 4.518 | 4.035 | 356 | 30.987 | 21,571 | 713 |
| Matrix multiply | SLUG baseline | pass | 5.232 | 4.316 | 352 | 32.744 | 21,490 | 713 |
| Matrix multiply | Rust | pass | 4.310 | 3.730 | 1,388 | 276.383 | 346,688 | 1,156 |
| Matrix multiply | C | pass | 4.250 | 3.521 | 948 | 81.006 | 14,504 | 1,231 |
| Matrix multiply | C static | pass | 3.616 | 3.227 | 1,140 | 137.776 | 795,072 | 1,231 |
| Matrix multiply | C++ | pass | 6.746 | 6.008 | 1,976 | 616.346 | 14,608 | 1,063 |
| Matrix multiply | Go | pass | 8.597 | 10.184 | 2,548 | 228.012 | 1,613,984 | 949 |
| Matrix multiply | Python | pass | 918.833 | 914.294 | 6,372 | N/A | 606 | 606 |
| Matrix multiply | JavaScript | pass | 151.468 | 175.502 | 45,516 | N/A | 794 | 794 |
| Matrix multiply | Zig safe | pass | 5.011 | 4.801 | 1,376 | 5401.493 | 253,352 | 2,102 |
| Matrix multiply | Nim checked | pass | 11.937 | 11.640 | 1,060 | 1356.085 | 72,456 | 749 |
| Trapping rainwater | SLUG candidate | pass | 15.560 | 14.805 | 7,856 | 21.322 | 20,724 | 628 |
| Trapping rainwater | SLUG baseline | pass | 14.335 | 13.410 | 7,852 | 19.329 | 20,723 | 628 |
| Trapping rainwater | Rust | pass | 18.910 | 18.443 | 8,912 | 258.902 | 346,448 | 1,140 |
| Trapping rainwater | C | pass | 17.568 | 17.286 | 8,452 | 94.322 | 14,504 | 1,130 |
| Trapping rainwater | C static | pass | 18.515 | 17.134 | 8,640 | 145.621 | 795,072 | 1,130 |
| Trapping rainwater | C++ | pass | 20.505 | 20.136 | 9,480 | 486.982 | 14,608 | 1,004 |
| Trapping rainwater | Go | pass | 25.060 | 25.637 | 10,624 | 249.839 | 1,613,984 | 916 |
| Trapping rainwater | Python | pass | 476.909 | 474.811 | 13,900 | N/A | 590 | 590 |
| Trapping rainwater | JavaScript | pass | 147.048 | 174.114 | 52,376 | N/A | 750 | 750 |
| Trapping rainwater | Zig safe | pass | 17.635 | 17.248 | 8,912 | 5222.177 | 253,080 | 1,974 |
| Trapping rainwater | Nim checked | pass | 19.651 | 18.967 | 8,564 | 1088.867 | 72,456 | 701 |
| Floating-point kernel | SLUG candidate | pass | 3.277 | 2.637 | 28 | 26.594 | 7,831 | 239 |
| Floating-point kernel | SLUG baseline | pass | 3.277 | 2.637 | 28 | 20.417 | 7,831 | 239 |
| Floating-point kernel | Rust | pass | 7.342 | 6.952 | 1,076 | 230.657 | 346,384 | 570 |
| Floating-point kernel | C | pass | 8.330 | 7.194 | 624 | 71.848 | 14,488 | 630 |
| Floating-point kernel | C static | pass | 8.534 | 7.218 | 824 | 130.047 | 795,072 | 630 |
| Floating-point kernel | C++ | pass | 9.650 | 9.256 | 1,656 | 600.118 | 14,488 | 546 |
| Floating-point kernel | Go | pass | 9.392 | 9.367 | 2,196 | 210.480 | 1,613,984 | 496 |
| Floating-point kernel | Python | pass | 678.036 | 672.013 | 6,068 | N/A | 356 | 356 |
| Floating-point kernel | JavaScript | pass | 152.590 | 169.910 | 42,128 | N/A | 404 | 404 |
| Floating-point kernel | Zig safe | pass | 7.211 | 6.735 | 1,052 | 5208.960 | 253,168 | 1,328 |
| Floating-point kernel | Nim checked | pass | 29.138 | 27.489 | 764 | 1115.184 | 76,744 | 343 |
| File scan | SLUG candidate | pass | 6.398 | 5.488 | 4,136 | 24.100 | 16,830 | 194 |
| File scan | SLUG baseline | pass | 6.550 | 5.817 | 4,136 | 17.113 | 16,753 | 194 |
| File scan | Rust | pass | 40.001 | 39.381 | 5,168 | 249.988 | 348,864 | 524 |
| File scan | C | pass | 36.242 | 35.855 | 4,804 | 99.741 | 14,552 | 848 |
| File scan | C static | pass | 36.663 | 33.543 | 4,884 | 230.461 | 803,264 | 848 |
| File scan | C++ | pass | 60.475 | 58.708 | 5,956 | 695.902 | 14,656 | 624 |
| File scan | Go | pass | 39.015 | 43.840 | 6,936 | 197.771 | 1,695,904 | 480 |
| File scan | Python | pass | 833.715 | 833.367 | 10,108 | N/A | 298 | 298 |
| File scan | JavaScript | pass | 177.733 | 191.895 | 45,976 | N/A | 343 | 343 |
| File scan | Zig safe | pass | 36.815 | 35.770 | 5,196 | 5058.382 | 253,320 | 1,273 |
| File scan | Nim checked | pass | 36.142 | 35.617 | 4,884 | 1355.647 | 76,696 | 299 |

## Archived E454 practical

15 timing repetitions; 3 measured builds. Missing peer tools: none.

| Workload | Configuration | Status | Wall ms | CPU ms | Peak RSS KiB | Build ms | Artifact/entry B | Source B |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Graph BFS | SLUG candidate | pass | 13.637 | 12.919 | 1,608 | 19.852 | 23,896 | 675 |
| Graph BFS | SLUG baseline | pass | 13.637 | 12.919 | 1,608 | 21.640 | 23,896 | 675 |
| Graph BFS | Rust | pass | 9.783 | 9.489 | 2,648 | 252.744 | 347,608 | 1,134 |
| Graph BFS | C | pass | 7.249 | 6.963 | 2,196 | 113.909 | 14,504 | 1,164 |
| Graph BFS | C static | pass | 8.722 | 8.087 | 2,396 | 155.481 | 795,072 | 1,164 |
| Graph BFS | C++ | pass | 10.519 | 9.711 | 3,256 | 652.960 | 14,608 | 996 |
| Graph BFS | Go | pass | 10.356 | 11.213 | 3,808 | 174.869 | 1,613,984 | 891 |
| Graph BFS | Python | pass | 258.764 | 254.163 | 10,748 | N/A | 584 | 584 |
| Graph BFS | JavaScript | pass | 175.151 | 197.857 | 46,000 | N/A | 747 | 747 |
| Graph BFS | Zig safe | pass | 8.912 | 8.624 | 2,676 | 5510.808 | 254,056 | 2,087 |
| Graph BFS | Nim checked | pass | 10.695 | 10.362 | 2,328 | 1384.342 | 72,520 | 720 |
| Hash counting | SLUG candidate | pass | 6.533 | 6.187 | 2,096 | 24.102 | 23,624 | 779 |
| Hash counting | SLUG baseline | pass | 6.533 | 6.187 | 2,096 | 32.811 | 23,624 | 779 |
| Hash counting | Rust | pass | 7.735 | 7.351 | 3,128 | 249.405 | 346,896 | 1,251 |
| Hash counting | C | pass | 7.386 | 6.711 | 2,684 | 92.225 | 14,504 | 1,300 |
| Hash counting | C static | pass | 6.131 | 5.588 | 2,872 | 199.283 | 795,072 | 1,300 |
| Hash counting | C++ | pass | 7.332 | 6.600 | 3,748 | 633.015 | 14,608 | 1,132 |
| Hash counting | Go | pass | 10.096 | 10.680 | 4,348 | 222.877 | 1,613,984 | 1,021 |
| Hash counting | Python | pass | 156.075 | 155.379 | 10,028 | N/A | 663 | 663 |
| Hash counting | JavaScript | pass | 148.694 | 179.475 | 47,004 | N/A | 855 | 855 |
| Hash counting | Zig safe | pass | 7.636 | 7.412 | 3,100 | 4593.317 | 253,256 | 2,203 |
| Hash counting | Nim checked | pass | 6.765 | 6.038 | 2,788 | 1286.312 | 72,520 | 799 |
| RLE encode | SLUG candidate | pass | 19.076 | 17.994 | 11,772 | 36.768 | 25,150 | 1,030 |
| RLE encode | SLUG baseline | pass | 19.076 | 17.994 | 11,772 | 35.729 | 25,150 | 1,030 |
| RLE encode | Rust | pass | 10.083 | 9.685 | 5,840 | 242.234 | 347,200 | 1,536 |
| RLE encode | C | pass | 10.783 | 9.836 | 5,376 | 83.440 | 14,504 | 1,633 |
| RLE encode | C static | pass | 7.565 | 7.117 | 5,608 | 133.495 | 795,072 | 1,633 |
| RLE encode | C++ | pass | 18.209 | 17.745 | 13,388 | 581.706 | 14,608 | 1,423 |
| RLE encode | Go | pass | 13.209 | 16.294 | 7,684 | 199.268 | 1,613,984 | 1,277 |
| RLE encode | Python | pass | 236.154 | 235.743 | 17,856 | N/A | 823 | 823 |
| RLE encode | JavaScript | pass | 148.590 | 171.743 | 49,920 | N/A | 1,075 | 1,075 |
| RLE encode | Zig safe | pass | 8.634 | 8.426 | 5,880 | 5146.133 | 253,656 | 2,613 |
| RLE encode | Nim checked | pass | 15.317 | 15.070 | 12,456 | 1395.313 | 72,456 | 986 |
| Text tokenization | SLUG candidate | pass | 19.650 | 19.356 | 4,128 | 25.120 | 9,214 | 598 |
| Text tokenization | SLUG baseline | pass | 28.457 | 27.720 | 4,132 | 23.810 | 8,994 | 598 |
| Text tokenization | Rust | pass | 13.026 | 12.547 | 5,176 | 260.372 | 348,880 | 1,089 |
| Text tokenization | C | pass | 17.757 | 17.544 | 4,808 | 92.877 | 14,552 | 1,421 |
| Text tokenization | C static | pass | 16.814 | 16.533 | 4,888 | 139.181 | 803,264 | 1,421 |
| Text tokenization | C++ | pass | 35.679 | 35.158 | 5,948 | 694.931 | 14,656 | 1,197 |
| Text tokenization | Go | pass | 22.960 | 27.739 | 6,944 | 221.857 | 1,695,904 | 1,021 |
| Text tokenization | Python | pass | 977.597 | 976.496 | 10,160 | N/A | 613 | 613 |
| Text tokenization | JavaScript | pass | 137.539 | 150.191 | 46,260 | N/A | 792 | 792 |
| Text tokenization | Zig safe | pass | 9.565 | 9.237 | 5,196 | 4611.151 | 253,432 | 1,848 |
| Text tokenization | Nim checked | pass | 22.117 | 21.714 | 4,872 | 1424.307 | 76,696 | 656 |
| Triangle rasterization | SLUG candidate | pass | 9.300 | 8.771 | 644 | 43.749 | 23,634 | 1,425 |
| Triangle rasterization | SLUG baseline | pass | 9.300 | 8.771 | 644 | 47.268 | 23,634 | 1,425 |
| Triangle rasterization | Rust | pass | 6.163 | 5.741 | 1,688 | 293.809 | 347,280 | 2,222 |
| Triangle rasterization | C | pass | 6.077 | 5.794 | 1,256 | 213.548 | 14,504 | 2,251 |
| Triangle rasterization | C static | pass | 5.211 | 5.047 | 1,416 | 255.315 | 795,072 | 2,251 |
| Triangle rasterization | C++ | pass | 7.491 | 7.034 | 2,272 | 640.207 | 14,608 | 2,125 |
| Triangle rasterization | Go | pass | 10.398 | 11.382 | 2,884 | 219.631 | 1,613,984 | 1,974 |
| Triangle rasterization | Python | pass | 1111.504 | 1095.380 | 6,772 | N/A | 1,225 | 1,225 |
| Triangle rasterization | JavaScript | pass | 135.427 | 180.814 | 46,240 | N/A | 1,687 | 1,687 |
| Triangle rasterization | Zig safe | pass | 8.040 | 7.677 | 1,656 | 5043.690 | 254,168 | 3,047 |
| Triangle rasterization | Nim checked | pass | 9.402 | 8.937 | 1,344 | 1150.014 | 76,616 | 1,537 |

## Archived E450 practical (earlier trial)

15 timing repetitions; 3 measured builds. Missing peer tools: none.

| Workload | Configuration | Status | Wall ms | CPU ms | Peak RSS KiB | Build ms | Artifact/entry B | Source B |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Graph BFS | SLUG candidate | pass | 13.290 | 12.563 | 1,608 | 25.028 | 23,896 | 675 |
| Graph BFS | SLUG baseline | pass | 15.577 | 15.291 | 1,608 | 22.559 | 23,696 | 675 |
| Graph BFS | Rust | pass | 7.830 | 7.617 | 2,648 | 290.811 | 347,608 | 1,134 |
| Graph BFS | C | pass | 8.220 | 7.748 | 2,200 | 104.348 | 14,504 | 1,164 |
| Graph BFS | C static | pass | 7.888 | 7.663 | 2,388 | 186.462 | 795,072 | 1,164 |
| Graph BFS | C++ | pass | 10.004 | 9.762 | 3,232 | 618.048 | 14,608 | 996 |
| Graph BFS | Go | pass | 10.844 | 11.579 | 3,804 | 202.159 | 1,613,984 | 891 |
| Graph BFS | Python | pass | 241.283 | 240.923 | 10,748 | N/A | 584 | 584 |
| Graph BFS | JavaScript | pass | 160.175 | 181.562 | 46,348 | N/A | 747 | 747 |
| Graph BFS | Zig safe | pass | 8.362 | 8.010 | 2,628 | 6812.585 | 254,056 | 2,087 |
| Graph BFS | Nim checked | pass | 9.822 | 9.489 | 2,300 | 1075.903 | 72,520 | 720 |
| Hash counting | SLUG candidate | pass | 7.051 | 6.711 | 2,100 | 36.162 | 23,624 | 779 |
| Hash counting | SLUG baseline | pass | 8.262 | 7.843 | 2,096 | 27.666 | 23,459 | 779 |
| Hash counting | Rust | pass | 7.583 | 7.115 | 3,128 | 358.865 | 346,896 | 1,251 |
| Hash counting | C | pass | 7.651 | 7.212 | 2,680 | 103.180 | 14,504 | 1,300 |
| Hash counting | C static | pass | 6.552 | 5.912 | 2,876 | 134.163 | 795,072 | 1,300 |
| Hash counting | C++ | pass | 7.675 | 7.404 | 3,724 | 738.552 | 14,608 | 1,132 |
| Hash counting | Go | pass | 11.624 | 13.469 | 4,420 | 207.986 | 1,613,984 | 1,021 |
| Hash counting | Python | pass | 157.915 | 157.585 | 10,032 | N/A | 663 | 663 |
| Hash counting | JavaScript | pass | 172.820 | 201.787 | 47,156 | N/A | 855 | 855 |
| Hash counting | Zig safe | pass | 7.774 | 7.577 | 3,112 | 5721.814 | 253,256 | 2,203 |
| Hash counting | Nim checked | pass | 7.514 | 7.285 | 2,816 | 1224.166 | 72,520 | 799 |
| RLE encode | SLUG candidate | pass | 19.999 | 19.501 | 11,768 | 37.782 | 25,150 | 1,030 |
| RLE encode | SLUG baseline | pass | 21.914 | 21.364 | 11,772 | 38.277 | 25,002 | 1,030 |
| RLE encode | Rust | pass | 10.811 | 10.573 | 5,860 | 301.478 | 347,200 | 1,536 |
| RLE encode | C | pass | 9.365 | 9.132 | 5,416 | 132.367 | 14,504 | 1,633 |
| RLE encode | C static | pass | 9.625 | 8.974 | 5,524 | 151.828 | 795,072 | 1,633 |
| RLE encode | C++ | pass | 17.076 | 16.809 | 13,388 | 664.692 | 14,608 | 1,423 |
| RLE encode | Go | pass | 13.685 | 15.375 | 7,712 | 276.290 | 1,613,984 | 1,277 |
| RLE encode | Python | pass | 241.624 | 232.131 | 17,860 | N/A | 823 | 823 |
| RLE encode | JavaScript | pass | 158.479 | 183.572 | 49,592 | N/A | 1,075 | 1,075 |
| RLE encode | Zig safe | pass | 8.195 | 7.943 | 5,844 | 5827.505 | 253,656 | 2,613 |
| RLE encode | Nim checked | pass | 16.044 | 15.474 | 12,484 | 1318.592 | 72,456 | 986 |
| Text tokenization | SLUG candidate | pass | 33.951 | 33.129 | 4,128 | 24.203 | 8,994 | 598 |
| Text tokenization | SLUG baseline | pass | 75.434 | 74.995 | 36,900 | 23.388 | 10,002 | 598 |
| Text tokenization | Rust | pass | 13.325 | 12.918 | 5,180 | 250.811 | 348,880 | 1,089 |
| Text tokenization | C | pass | 20.941 | 20.416 | 4,772 | 153.315 | 14,552 | 1,421 |
| Text tokenization | C static | pass | 18.328 | 15.806 | 4,888 | 167.580 | 803,264 | 1,421 |
| Text tokenization | C++ | pass | 40.274 | 39.876 | 5,956 | 948.501 | 14,656 | 1,197 |
| Text tokenization | Go | pass | 32.112 | 34.439 | 6,924 | 267.766 | 1,695,904 | 1,021 |
| Text tokenization | Python | pass | 1205.739 | 1196.271 | 10,168 | N/A | 613 | 613 |
| Text tokenization | JavaScript | pass | 165.798 | 189.646 | 46,256 | N/A | 792 | 792 |
| Text tokenization | Zig safe | pass | 12.443 | 11.955 | 5,196 | 6157.843 | 253,432 | 1,848 |
| Text tokenization | Nim checked | pass | 23.865 | 23.351 | 4,892 | 1432.037 | 76,696 | 656 |
| Triangle rasterization | SLUG candidate | pass | 12.860 | 10.928 | 644 | 40.387 | 23,634 | 1,425 |
| Triangle rasterization | SLUG baseline | pass | 40.760 | 40.314 | 648 | 39.756 | 21,735 | 1,425 |
| Triangle rasterization | Rust | pass | 6.432 | 6.142 | 1,668 | 312.947 | 347,280 | 2,222 |
| Triangle rasterization | C | pass | 6.610 | 6.162 | 1,228 | 117.742 | 14,504 | 2,251 |
| Triangle rasterization | C static | pass | 5.336 | 4.669 | 1,420 | 184.769 | 795,072 | 2,251 |
| Triangle rasterization | C++ | pass | 7.832 | 7.593 | 2,272 | 703.366 | 14,608 | 2,125 |
| Triangle rasterization | Go | pass | 11.167 | 11.787 | 2,884 | 238.929 | 1,613,984 | 1,974 |
| Triangle rasterization | Python | pass | 1126.560 | 1102.708 | 6,784 | N/A | 1,225 | 1,225 |
| Triangle rasterization | JavaScript | pass | 193.374 | 231.882 | 46,328 | N/A | 1,687 | 1,687 |
| Triangle rasterization | Zig safe | pass | 7.968 | 7.482 | 1,652 | 5970.869 | 254,168 | 3,047 |
| Triangle rasterization | Nim checked | pass | 10.239 | 9.978 | 1,336 | 1394.373 | 76,616 | 1,537 |

## Current E494 systems

7 timing repetitions, 4 MiB verified payload, 200 file transactions.

| Workload | Configuration | Status | Wall ms | CPU ms | MiB/s incl startup | Artifact/entry B | Source B |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| TCP whole buffer | SLUG 2.1.0 E494 | pass | 12.793 | 9.124 | 312.671 | 72,485 | 334 |
| TCP whole buffer | SLUG 2.0.0 | fail | N/A | N/A | N/A | N/A | 334 |
| TCP whole buffer | SLUG 1.0.2 | pass | 15.048 | 14.405 | 265.824 | 50,088 | 334 |
| TCP whole buffer | C | pass | 12.680 | 9.068 | 315.463 | 14,592 | 824 |
| TCP whole buffer | C static | pass | 16.311 | 6.888 | 245.240 | 803,264 | 824 |
| TCP whole buffer | Python | pass | 67.229 | 63.961 | 59.498 | N/A | 289 |
| TCP streamed | SLUG 2.1.0 E494 | pass | 9.619 | 7.718 | 415.860 | 82,388 | 367 |
| TCP streamed | SLUG 2.0.0 | fail | N/A | N/A | N/A | N/A | 367 |
| TCP streamed | SLUG 1.0.2 | pass | 9.582 | 6.870 | 417.470 | 54,000 | 367 |
| TCP streamed | C | pass | 13.431 | 4.976 | 297.822 | 14,560 | 741 |
| TCP streamed | C static | pass | 10.539 | 3.291 | 379.539 | 803,264 | 741 |
| TCP streamed | Python | pass | 54.766 | 47.646 | 73.038 | N/A | 275 |
| File transactions | SLUG 2.1.0 E494 | pass | 12.295 | 11.273 | N/A | 26,070 | 380 |
| File transactions | SLUG 2.0.0 | fail | N/A | N/A | N/A | N/A | 380 |
| File transactions | SLUG 1.0.2 | pass | 11.222 | 10.831 | N/A | 49,920 | 380 |
| File transactions | C | pass | 7.805 | 6.881 | N/A | 14,552 | 629 |
| File transactions | C static | pass | 7.644 | 6.842 | N/A | 795,072 | 629 |
| File transactions | Python | pass | 56.282 | 55.879 | N/A | N/A | 291 |
| HTTP round trips | SLUG 2.1.0 E494 | pass | 5.868 | 1.997 | N/A | 72,183 | 457 |
| HTTP round trips | SLUG 2.0.0 | fail | N/A | N/A | N/A | N/A | 457 |
| HTTP round trips | SLUG 1.0.2 | pass | 7.238 | 2.684 | N/A | 49,792 | 457 |
| HTTP round trips | C | pass | 7.028 | 3.366 | N/A | 14,536 | 897 |
| HTTP round trips | C static | pass | 6.695 | 2.525 | N/A | 795,072 | 897 |
| HTTP round trips | Python | pass | 36.335 | 32.528 | N/A | N/A | 389 |
| Process spawn | SLUG 2.1.0 E494 | pass | 43.000 | 38.736 | N/A | 27,420 | 118 |
| Process spawn | SLUG 2.0.0 | fail | N/A | N/A | N/A | N/A | 118 |
| Process spawn | SLUG 1.0.2 | pass | 51.973 | 45.027 | N/A | 41,000 | 118 |
| Process spawn | C | pass | 49.486 | 46.071 | N/A | 14,512 | 354 |
| Process spawn | C static | pass | 40.531 | 38.594 | N/A | 811,464 | 354 |
| Process spawn | Python | pass | 77.030 | 75.283 | N/A | N/A | 111 |

## Archived E450 systems

15 timing repetitions, 4 MiB verified payload, 200 file transactions.

| Workload | Configuration | Status | Wall ms | CPU ms | MiB/s incl startup | Artifact/entry B | Source B |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| TCP whole buffer | SLUG candidate | pass | 15.216 | 11.613 | 262.873 | 72,481 | 334 |
| TCP whole buffer | C | pass | 19.709 | 12.468 | 202.952 | 14,592 | 824 |
| TCP whole buffer | C static | pass | 15.852 | 8.916 | 252.331 | 803,264 | 824 |
| TCP whole buffer | Rust | pass | 19.555 | 10.114 | 204.549 | 352,696 | 422 |
| TCP whole buffer | Go | pass | 19.913 | 16.938 | 200.873 | 2,269,344 | 419 |
| TCP whole buffer | Nim checked | pass | 29.096 | 26.035 | 137.476 | 93,432 | 297 |
| TCP whole buffer | Python | pass | 80.390 | 76.907 | 49.757 | N/A | 289 |
| TCP whole buffer | SLUG baseline | pass | 194.978 | 193.254 | 20.515 | 72,363 | 334 |
| TCP streamed | SLUG candidate | pass | 9.632 | 8.143 | 415.283 | 82,384 | 367 |
| TCP streamed | C | pass | 14.873 | 6.415 | 268.952 | 14,560 | 741 |
| TCP streamed | C static | pass | 14.361 | 4.400 | 278.530 | 803,264 | 741 |
| TCP streamed | Rust | pass | 12.290 | 4.873 | 325.469 | 351,008 | 484 |
| TCP streamed | Go | pass | 13.604 | 9.208 | 294.039 | 2,269,344 | 475 |
| TCP streamed | Nim checked | pass | 17.920 | 16.555 | 223.217 | 93,400 | 344 |
| TCP streamed | Python | pass | 62.508 | 54.218 | 63.992 | N/A | 275 |
| TCP streamed | SLUG baseline | pass | 86.709 | 85.804 | 46.131 | 82,290 | 367 |
| File transactions | SLUG candidate | pass | 16.384 | 15.920 | N/A | 26,060 | 380 |
| File transactions | C | pass | 8.843 | 8.149 | N/A | 14,552 | 629 |
| File transactions | C static | pass | 7.303 | 6.436 | N/A | 795,072 | 629 |
| File transactions | Rust | pass | 7.741 | 7.132 | N/A | 355,272 | 507 |
| File transactions | Go | pass | 13.425 | 14.620 | N/A | 1,720,480 | 557 |
| File transactions | Nim checked | pass | 9.717 | 8.549 | N/A | 93,336 | 381 |
| File transactions | Python | pass | 62.827 | 62.566 | N/A | N/A | 291 |
| File transactions | SLUG baseline | pass | 16.830 | 16.176 | N/A | 26,537 | 380 |
| HTTP round trips | SLUG candidate | pass | 5.834 | 2.056 | N/A | 72,169 | 457 |
| HTTP round trips | C | pass | 7.295 | 2.721 | N/A | 14,536 | 897 |
| HTTP round trips | C static | pass | 6.582 | 2.692 | N/A | 795,072 | 897 |
| HTTP round trips | Rust | pass | 7.856 | 3.575 | N/A | 350,968 | 529 |
| HTTP round trips | Go | pass | 10.181 | 6.245 | N/A | 2,269,344 | 537 |
| HTTP round trips | Nim checked | pass | 8.302 | 4.023 | N/A | 93,336 | 409 |
| HTTP round trips | Python | pass | 56.078 | 51.695 | N/A | N/A | 389 |
| HTTP round trips | SLUG baseline | pass | 5.783 | 1.854 | N/A | 72,169 | 457 |
| Process spawn | SLUG candidate | pass | 48.910 | 43.314 | N/A | 27,395 | 118 |
| Process spawn | C | pass | 48.485 | 44.828 | N/A | 14,512 | 354 |
| Process spawn | C static | pass | 48.946 | 46.587 | N/A | 811,464 | 354 |
| Process spawn | Rust | pass | 41.988 | 40.800 | N/A | 388,760 | 262 |
| Process spawn | Go | pass | 47.690 | 49.148 | N/A | 1,982,624 | 196 |
| Process spawn | Nim checked | pass | 45.230 | 40.891 | N/A | 101,624 | 198 |
| Process spawn | Python | pass | 104.038 | 102.200 | N/A | N/A | 111 |
| Process spawn | SLUG baseline | pass | 43.896 | 40.609 | N/A | 27,395 | 118 |

## Empirical safety outcomes

These tests contrast language behavior rather than compute a universal memory-safety score. Rust is unavailable on this host; its archived safety data is separately identified.

| Case | SLUG 1.0.2 | SLUG 2.0.0 | SLUG 2.1.0 | Rust |
|---|---|---|---|---|
| index-in-range | normal completion; inspect value/semantics | structured diagnostic / language-level failure | normal completion; inspect value/semantics | toolchain unavailable |
| index-past-end | structured diagnostic / language-level failure | structured diagnostic / language-level failure | structured diagnostic / language-level failure | toolchain unavailable |
| write-past-end | structured diagnostic / language-level failure | structured diagnostic / language-level failure | structured diagnostic / language-level failure | toolchain unavailable |
| empty-list-read | structured diagnostic / language-level failure | structured diagnostic / language-level failure | structured diagnostic / language-level failure | toolchain unavailable |
| null-access | structured diagnostic / language-level failure | signal termination (investigate) | structured diagnostic / language-level failure | toolchain unavailable |
| wrong-dynamic-kind | structured diagnostic / language-level failure | signal termination (investigate) | structured diagnostic / language-level failure | toolchain unavailable |
| divide-zero | structured diagnostic / language-level failure | structured diagnostic / language-level failure | structured diagnostic / language-level failure | toolchain unavailable |
| shared-mutable-alias | normal completion; inspect value/semantics | normal completion; inspect value/semantics | normal completion; inspect value/semantics | toolchain unavailable |
| borrow-across-growth | normal completion; inspect value/semantics | normal completion; inspect value/semantics | normal completion; inspect value/semantics | toolchain unavailable |
| use-after-move | normal completion; inspect value/semantics | normal completion; inspect value/semantics | normal completion; inspect value/semantics | toolchain unavailable |
| bytes-read-past-end | structured diagnostic / language-level failure | structured diagnostic / language-level failure | structured diagnostic / language-level failure | toolchain unavailable |
| immutable-index-write | structured diagnostic / language-level failure | normal completion; inspect value/semantics | normal completion; inspect value/semantics | toolchain unavailable |
| indexed-after-growth | normal completion; inspect value/semantics | normal completion; inspect value/semantics | normal completion; inspect value/semantics | toolchain unavailable |
| closed-file-read | structured diagnostic / language-level failure | structured diagnostic / language-level failure | structured diagnostic / language-level failure | toolchain unavailable |
| safe-file-read | normal completion; inspect value/semantics | structured diagnostic / language-level failure | normal completion; inspect value/semantics | toolchain unavailable |
| nested-alias-after-growth | normal completion; inspect value/semantics | normal completion; inspect value/semantics | normal completion; inspect value/semantics | toolchain unavailable |
| typed-integer-wrong-kind | structured diagnostic / language-level failure | normal completion; inspect value/semantics | structured diagnostic / language-level failure | toolchain unavailable |

## Archived safety outcomes

These earlier compiler cases are not formal safety scores or current Rust comparisons.

### E447 vs Rust

SLUG SHA-256: 6ccc1d4a331f79fa833e1c0ca931e1d5556a5b78137f95ca7e9c0da4ba9f6fcc. Rust: rustc 1.101.0 (4fe83d837 2026-12-22).

| Case | E447 | Rust |
| --- | ---: | ---: |
| index-in-range | normal completion; inspect value/semantics | normal completion; inspect value/semantics |
| index-past-end | structured diagnostic / language-level failure | structured diagnostic / language-level failure |
| write-past-end | structured diagnostic / language-level failure | structured diagnostic / language-level failure |
| empty-list-read | structured diagnostic / language-level failure | structured diagnostic / language-level failure |
| null-access | structured diagnostic / language-level failure | structured diagnostic / language-level failure |
| wrong-dynamic-kind | structured diagnostic / language-level failure | structured diagnostic / language-level failure |
| divide-zero | structured diagnostic / language-level failure | structured diagnostic / language-level failure |
| shared-mutable-alias | normal completion; inspect value/semantics | structured diagnostic / language-level failure |
| borrow-across-growth | normal completion; inspect value/semantics | structured diagnostic / language-level failure |
| use-after-move | normal completion; inspect value/semantics | structured diagnostic / language-level failure |
| bytes-read-past-end | structured diagnostic / language-level failure | structured diagnostic / language-level failure |
| immutable-index-write | normal completion; inspect value/semantics | structured diagnostic / language-level failure |
| indexed-after-growth | normal completion; inspect value/semantics | normal completion; inspect value/semantics |
| closed-file-read | structured diagnostic / language-level failure | structured diagnostic / language-level failure |
| safe-file-read | normal completion; inspect value/semantics | normal completion; inspect value/semantics |
| nested-alias-after-growth | normal completion; inspect value/semantics | structured diagnostic / language-level failure |

### E450 vs Rust

SLUG SHA-256: b46cad08514e1fd0b43452ffe911188bafdd37822af8a04c9644090e2bac5d3d. Rust: rustc 1.101.0 (4fe83d837 2026-12-22).

| Case | E450 | Rust |
| --- | ---: | ---: |
| index-in-range | normal completion; inspect value/semantics | normal completion; inspect value/semantics |
| index-past-end | structured diagnostic / language-level failure | structured diagnostic / language-level failure |
| write-past-end | structured diagnostic / language-level failure | structured diagnostic / language-level failure |
| empty-list-read | structured diagnostic / language-level failure | structured diagnostic / language-level failure |
| null-access | structured diagnostic / language-level failure | structured diagnostic / language-level failure |
| wrong-dynamic-kind | structured diagnostic / language-level failure | structured diagnostic / language-level failure |
| divide-zero | structured diagnostic / language-level failure | structured diagnostic / language-level failure |
| shared-mutable-alias | normal completion; inspect value/semantics | structured diagnostic / language-level failure |
| borrow-across-growth | normal completion; inspect value/semantics | structured diagnostic / language-level failure |
| use-after-move | normal completion; inspect value/semantics | structured diagnostic / language-level failure |
| bytes-read-past-end | structured diagnostic / language-level failure | structured diagnostic / language-level failure |
| immutable-index-write | normal completion; inspect value/semantics | structured diagnostic / language-level failure |
| indexed-after-growth | normal completion; inspect value/semantics | normal completion; inspect value/semantics |
| closed-file-read | structured diagnostic / language-level failure | structured diagnostic / language-level failure |
| safe-file-read | normal completion; inspect value/semantics | normal completion; inspect value/semantics |
| nested-alias-after-growth | normal completion; inspect value/semantics | structured diagnostic / language-level failure |


## Archived pinned startup audit

Separate E447/E450/C runs; raw group keys (0 and 8) retained exactly as recorded. These do not replace the current E494 startup workload.

| Archive group | Configuration | Samples | Wall median ms | CPU median ms |
|---|---|---:|---:|---:|
| 0 | E447 | 101 | 1.437 | 0.142 |
| 0 | E450 | 101 | 1.399 | 0.142 |
| 0 | C | 101 | 2.189 | 0.883 |
| 0 | C-static | 101 | 1.893 | 0.580 |
| 8 | E447 | 101 | 1.427 | 0.139 |
| 8 | E450 | 101 | 1.233 | 0.141 |
| 8 | C | 101 | 2.217 | 0.958 |
| 8 | C-static | 101 | 1.986 | 0.666 |


## Historical candidate scorecards (not SLUG 2.1.0)

These archived development builds are **not the published E494 compiler**. Labels “SLUG” and “SLUG baseline” refer only to the candidates identified below. Rust, Go, Zig ReleaseSafe and Nim checked were available on the earlier host. The original and systems suites compare E450 against E447; practical compares E454 against baseline cca463bb. No mixed-host or mixed-version ranking is valid.

<details>
<summary>Earlier E450 systems — including Rust, Go and Nim</summary>

#### Combined E450 review candidate: same-machine systems scorecard

40/40 workloads/configurations passed, 15 shuffled measured repetitions. Every transfer payload matched the independent SHA-256, HTTP handshakes and transactions verified. Runtime score is the geometric mean of best measured / measured per workload, not a universal language rank.

|Language|TCP whole ms|TCP stream ms|File txn ms|HTTP ms|Spawn ms|Wall score|CPU score|
|---|---:|---:|---:|---:|---:|---:|---:|
|C static|15.852|14.361|7.303|6.582|48.946|86.5|90.3|
|Rust|19.555|12.290|7.741|7.856|41.988|84.2|82.0|
|SLUG|15.216|9.632|16.384|5.834|48.910|82.4|67.7|
|C|19.709|14.873|8.843|7.295|48.485|77.7|75.1|
|Go|19.913|13.604|13.425|10.181|47.690|68.2|48.6|
|Nim checked|29.096|17.920|9.717|8.302|45.230|67.2|50.0|
|SLUG baseline|194.978|86.709|16.830|5.783|43.896|32.5|24.8|
|Python|80.390|62.508|62.827|56.078|104.038|17.0|10.7|

SLUG baseline is E447 (qualified correctness baseline); SLUG is E450 (qualified review-only).

</details>
<details>
<summary>Earlier E450 original — full peer scores</summary>

#### SLUG language benchmark

Expanded competitor track; identical 9 frozen common workloads. Scores relative to best measured complete language on this machine only. Unavailable, failed or incomplete tools are not ranked.

##### Cross-language (wall runtime)

|Language|runtime|memory|startup|source|overall|
|---|---:|---:|---:|---:|---:|
|SLUG|91.9|99.8|100.0|95.3|95.6|
|SLUG baseline|85.4|98.7|100.0|95.3|92.4|
|C static|32.3|22.8|57.0|42.2|35.1|
|Nim checked|22.4|24.1|39.7|78.6|33.8|
|C|31.6|25.8|44.8|42.2|33.7|
|Rust|30.6|19.6|31.7|47.6|30.6|
|Zig safe|31.0|19.6|35.9|22.9|27.7|
|Go|24.8|12.1|21.3|56.3|25.8|
|C++|26.0|14.9|17.5|49.9|25.6|
|Python|0.8|5.8|2.9|82.9|14.7|
|JavaScript|3.4|1.1|0.5|69.6|12.3|

##### Native toolchains (wall runtime)

|Language|runtime|memory|startup|build|binary|source|overall|
|---|---:|---:|---:|---:|---:|---:|---:|
|SLUG|91.9|99.8|100.0|87.3|81.0|100.0|92.4|
|SLUG baseline|85.4|98.7|100.0|95.2|81.1|100.0|91.1|
|C|31.6|25.8|44.8|22.6|82.2|44.3|38.7|
|C++|26.0|14.9|17.5|3.3|81.8|52.4|29.2|
|C static|32.3|22.8|57.0|14.0|1.5|44.3|26.1|
|Nim checked|22.4|24.1|39.7|1.6|16.3|82.5|23.4|
|Rust|30.6|19.6|31.7|7.9|3.4|49.9|22.0|
|Zig safe|31.0|19.6|35.9|0.4|4.7|24.0|20.3|
|Go|24.8|12.1|21.3|9.1|0.7|59.0|17.7|

##### CPU runtime only (secondary)

|Language|runtime|overall|
|---|---:|---:|
|SLUG|90.8|90.8|
|SLUG baseline|88.6|88.6|
|C static|27.6|27.6|
|C|26.5|26.5|
|Rust|25.8|25.8|
|Zig safe|25.3|25.3|
|C++|21.4|21.4|
|Go|18.4|18.4|
|Nim checked|18.2|18.2|
|JavaScript|2.4|2.4|
|Python|0.6|0.6|

Detailed measurements in results.csv and results.json.

</details>
<details>
<summary>Earlier E454 practical — full peer scores</summary>

#### SLUG language benchmark

Separate practical workload track; graph, hashing, compression, text, software graphics. Scores relative to best measured complete language on this machine only. Unavailable, failed or incomplete tools are not ranked.

##### Cross-language (wall runtime)

|Language|runtime|memory|source|overall|
|---|---:|---:|---:|---:|
|C static|86.1|71.0|49.4|76.1|
|C|76.9|75.9|49.4|72.5|
|Rust|77.2|64.8|53.6|69.9|
|SLUG|55.8|85.5|87.3|69.4|
|Zig safe|82.0|64.9|32.2|69.4|
|SLUG baseline|51.8|85.5|87.3|67.2|
|Nim checked|59.2|61.9|83.6|63.7|
|Go|55.1|45.2|63.1|53.3|
|C++|53.7|46.5|56.4|52.0|
|Python|1.7|20.5|99.5|22.0|
|JavaScript|4.7|4.6|76.1|15.4|

##### Native toolchains (wall runtime)

|Language|runtime|memory|build|binary|source|overall|
|---|---:|---:|---:|---:|---:|---:|
|SLUG|55.8|85.5|98.4|66.4|99.1|73.3|
|SLUG baseline|51.8|85.5|91.0|66.7|99.1|70.7|
|C|76.9|75.9|25.2|90.8|56.2|70.0|
|C static|86.1|71.0|16.5|1.7|56.2|57.7|
|Rust|77.2|64.8|10.9|3.8|60.9|52.3|
|Zig safe|82.0|64.9|0.6|5.2|36.6|51.7|
|C++|53.7|46.5|4.4|90.2|64.1|50.5|
|Nim checked|59.2|61.9|2.1|17.8|95.0|46.9|
|Go|55.1|45.2|13.6|0.8|71.6|39.1|

##### CPU runtime only (secondary)

|Language|runtime|overall|
|---|---:|---:|
|C static|86.4|86.4|
|Zig safe|80.5|80.5|
|C|77.3|77.3|
|Rust|76.7|76.7|
|Nim checked|58.8|58.8|
|SLUG|55.5|55.5|
|C++|54.0|54.0|
|SLUG baseline|51.7|51.7|
|Go|46.2|46.2|
|JavaScript|3.8|3.8|
|Python|1.7|1.7|

Detailed measurements in results.csv and results.json.

</details>

