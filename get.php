<?php
include "koneksi.php";

mysqli_query($koneksi, "UPDATE visitor_counter SET total_visit = total_visit + 1 WHERE id = 1");

$query = mysqli_query($koneksi, "SELECT total_visit FROM visitor_counter WHERE id = 1");
$data = mysqli_fetch_assoc($query);

echo json_encode([
    "total_visit" => $data["total_visit"]
]);
?>