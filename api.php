<?php
header("Access-Control-Allow-Origin: *"); // Mengizinkan akses API dari semua origin
header("Content-Type: application/json; charset=UTF-8"); // Menentukan response dalam format JSON
header("Access-Control-Allow-Methods: GET, POST, DELETE, PUT, OPTIONS"); // Method HTTP yang diperbolehkan
// Header yang boleh dikirim client
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With"); 

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { // Menangani preflight request dari browser
    http_response_code(200);
    exit();
}

$data_file = 'cards.json'; // File penyimpanan data kartu
$method = $_SERVER['REQUEST_METHOD']; // Menyimpan method HTTP yang digunakan

function get_all_cards($data_file) { // Mengambil seluruh data kartu dari file JSON
    if (!file_exists($data_file)) { // Jika file belum ada
        file_put_contents($data_file, '[]'); // Buat file dengan array kosong
    }
    return json_decode(file_get_contents($data_file), true); // Return data dalam bentuk array
}

function save_cards($data_file, $cards) { // Menyimpan data kartu ke file JSON
    file_put_contents($data_file, json_encode($cards, JSON_PRETTY_PRINT)); // Simpan dengan format rapi
}

$cards = get_all_cards($data_file); // Ambil semua data kartu saat ini

switch ($method) {
    case 'GET': // Mengambil seluruh kartu
        echo json_encode($cards);
        break;

    case 'POST': // Menambahkan kartu baru
        $input = json_decode(file_get_contents("php://input"), true); // Ambil data JSON dari body request
        if (isset($input['question']) && isset($input['answer'])) { // Validasi input
            $new_card = [
                'id' => time() . rand(100, 999), // Generate ID unik
                'question' => htmlspecialchars($input['question']), // Simpan pertanyaan dengan sanitasi
                'answer' => htmlspecialchars($input['answer']) // Simpan jawaban dengan sanitasi
            ];
            $cards[] = $new_card; // Tambahkan kartu ke array
            save_cards($data_file, $cards); // Simpan perubahan ke file
            echo json_encode($new_card); // Kirim kartu baru sebagai response
        } else {
            http_response_code(400); // Request tidak valid
            echo json_encode(['message' => 'Invalid input']);
        }
        break;

    case 'DELETE': // Menghapus kartu berdasarkan ID
        $id = isset($_GET['id']) ? $_GET['id'] : null; // Ambil ID dari parameter URL
        if ($id) {
            $cards = array_filter($cards, function($card) use ($id) { // Filter kartu selain ID yang dihapus
                return $card['id'] != $id;
            });
            save_cards($data_file, array_values($cards)); // Simpan ulang array tanpa index lompat
            echo json_encode(['message' => 'Card deleted']); // Response sukses
        } else {
            http_response_code(400); // ID tidak diberikan
            echo json_encode(['message' => 'ID required']);
        }
        break;

    case 'PUT': // Menangani request PUT (update kartu berdasarkan ID)
    $id = isset($_GET['id']) ? $_GET['id'] : null; // Ambil ID dari query parameter
    $input = json_decode(file_get_contents("php://input"), true); // Ambil & decode body JSON

    if ($id && isset($input['question']) && isset($input['answer'])) { // Validasi ID & data input
        $found = false; // Penanda apakah kartu ditemukan

        foreach ($cards as $index => $card) { // Loop semua kartu
            if ($card['id'] == $id) { // Cek apakah ID cocok
                // Update pertanyaan (aman dari XSS)
                $cards[$index]['question'] = htmlspecialchars($input['question']);
                // Update jawaban (aman dari XSS)
                $cards[$index]['answer'] = htmlspecialchars($input['answer']); 
                $found = true; // Tandai kartu ditemukan
                break; // Hentikan loop
            }
        }

        if ($found) { // Jika kartu ditemukan
            save_cards($data_file, $cards); // Simpan perubahan ke file
            echo json_encode([
                'message' => 'Card updated', // Pesan sukses
                'card' => $cards[$index] // Data kartu terbaru
            ]);
        } else { // Jika kartu tidak ditemukan
            http_response_code(404); // Status not found
            echo json_encode(['message' => 'Card not found']); // Response error
        }
    } else { // Jika ID atau input tidak valid
        http_response_code(400); // Status bad request
        echo json_encode(['message' => 'Invalid ID or input']); // Response error
    }
    break; // Akhiri case PUT
}
?>