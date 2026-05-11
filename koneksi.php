<?php
$koneksi = mysqli_connect("localhost", "root", "", "qr_generator");

if (!$koneksi) {
    die("Koneksi gagal: " . mysqli_connect_error());
}
?>