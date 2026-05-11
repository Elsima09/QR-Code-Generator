<?php
include "koneksi.php";

$qr_type = $_POST["qr_type"] ?? "";
$qr_data = $_POST["qr_data"] ?? "";

if ($qr_type != "" && $qr_data != "") {
    $qr_type = mysqli_real_escape_string($koneksi, $qr_type);
    $qr_data = mysqli_real_escape_string($koneksi, $qr_data);

    mysqli_query($koneksi, "INSERT INTO qr_history (qr_type, qr_data) VALUES ('$qr_type', '$qr_data')");

    echo json_encode(["status" => "success"]);
} else {
    echo json_encode(["status" => "failed"]);
}
?>