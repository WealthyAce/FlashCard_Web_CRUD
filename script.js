const API_URL = 'http://localhost/Ujian_Flashcard/api.php'; // URL API PHP untuk CRUD flashcard
const container = document.querySelector(".container"); // Container utama halaman
const addQuestionCard = document.getElementById("add-question-card"); // Form tambah flashcard
const cardButton = document.getElementById("save-btn"); // Tombol simpan
const question = document.getElementById("question"); // Input pertanyaan
const answer = document.getElementById("answer"); // Input jawaban
const errorMessage = document.getElementById("error"); // Pesan error validasi
const addQuestion = document.getElementById("add-flashcard"); // Tombol add flashcard
const closeBtn = document.getElementById("close-btn"); // Tombol close form
const cardContainer = document.getElementById("card-con"); // Container kartu
let editBool = false; // Penanda mode edit (aktif/tidak)
let currentCardId = null; // Menyimpan ID kartu yang diedit

const initialDisplay = async () => { // Fungsi menampilkan semua flashcard
  const listContainer = document.querySelector(".card-list-container"); // Ambil container list
  listContainer.innerHTML = ""; // Reset isi container

  try {
    const response = await fetch(API_URL); // Request GET ke API
    if (!response.ok) throw new Error("Fetch gagal"); // Cek error response
    const flashcards = await response.json(); // Konversi JSON ke object
    cardContainer.classList.remove("hide"); // Pastikan container tampil

    flashcards.forEach(card => { // Loop semua data kartu
      createCardElement(card); // Buat elemen kartu
    });

  } catch (error) {
    // Pesan error UI
    listContainer.innerHTML = `<h2 style="text-align:center;color:red;">Gagal terhubung ke server</h2>`;
    console.error(error); // Log error ke console
  }
};

addQuestion.addEventListener("click", () => { // Event klik tombol tambah
  container.classList.add("hide"); // Sembunyikan halaman utama
  cardContainer.classList.add("hide"); // Sembunyikan daftar kartu
  question.value = ""; // Reset input pertanyaan
  answer.value = ""; // Reset input jawaban
  addQuestionCard.classList.remove("hide"); // Tampilkan form input
});

closeBtn.addEventListener("click", (hideQuestion = () => { // Event klik close form
  container.classList.remove("hide"); // Tampilkan halaman utama
  cardContainer.classList.remove("hide"); // Tampilkan daftar kartu
  addQuestionCard.classList.add("hide"); // Sembunyikan form
  editBool = false; // Reset mode edit
}));

cardButton.addEventListener("click", (submitQuestion = async () => { // Event klik tombol simpan (async)
  let tempQuestion = question.value.trim(); // Ambil nilai input pertanyaan & hapus spasi
  let tempAnswer = answer.value.trim(); // Ambil nilai input jawaban & hapus spasi

  if (!tempQuestion || !tempAnswer) { // Cek jika salah satu input kosong
    errorMessage.classList.remove("hide"); // Tampilkan pesan error
    return; // Hentikan proses submit
  }

  errorMessage.classList.add("hide"); // Sembunyikan error jika input valid

  if (editBool) { // Kondisi jika sedang mode edit
    try { // Blok penanganan error
      const response = await fetch(`${API_URL}?id=${currentCardId}`, { // Request ke API dengan ID kartu
        method: "PUT", // Method HTTP untuk update data
        headers: { "Content-Type": "application/json" }, // Header JSON
        body: JSON.stringify({ question: tempQuestion, answer: tempAnswer }) // Data yang dikirim
      });

      if (!response.ok) throw new Error("PUT gagal"); // Validasi response gagal

      editBool = false; // Nonaktifkan mode edit
      currentCardId = null; // Reset ID kartu
      await initialDisplay(); // Muat ulang daftar kartu
      hideQuestion(); // Tutup form input
    } catch (error) { // Tangkap error
      alert("Gagal memperbarui data"); // Notifikasi ke user
      console.error(error); // Log error ke console
    }
  } else { // Jika mode tambah baru
    try { // Blok penanganan error
      // ... (Logika POST yang sudah ada) // Tambah data baru ke API
    } catch (error) { // Tangkap error
      alert("Gagal menambahkan data"); // Notifikasi ke user
      console.error(error); // Log error ke console
    }
  }
}));

function createCardElement(cardData) { // Fungsi membuat elemen kartu
  const listCard = document.getElementsByClassName("card-list-container"); // Ambil container list
  const div = document.createElement("div"); // Buat elemen div kartu

  div.classList.add("card"); // Tambahkan class card
  div.setAttribute("data-id", cardData.id); // Simpan ID kartu

  div.innerHTML += `<p class="question-div">${cardData.question}</p>`; // Tampilkan pertanyaan

  const displayAnswer = document.createElement("p"); // Buat elemen jawaban
  displayAnswer.classList.add("answer-div", "hide"); // Sembunyikan jawaban awal
  displayAnswer.innerText = cardData.answer; // Isi teks jawaban

  const link = document.createElement("a"); // Buat tombol show/hide
  link.href = "#"; // Link dummy
  link.className = "show-hide-btn"; // Class tombol
  link.innerText = "Show/Hide"; // Teks tombol
  link.addEventListener("click", () => { // Event klik show/hide
    displayAnswer.classList.toggle("hide"); // Toggle jawaban
  });

  div.appendChild(link); // Tambahkan tombol ke kartu
  div.appendChild(displayAnswer); // Tambahkan jawaban ke kartu

  const buttonsCon = document.createElement("div"); // Container tombol
  buttonsCon.classList.add("buttons-con"); // Tambahkan class

  const editButton = document.createElement("button"); // Membuat tombol edit
  editButton.className = "edit"; // Memberi class edit
  editButton.innerHTML = `<i class="fa-solid fa-pen-to-square"></i>`; // Icon edit

  editButton.addEventListener("click", () => { // Event saat tombol edit diklik
    editBool = true; // Aktifkan mode edit
    currentCardId = cardData.id; // Simpan ID kartu yang sedang diedit
    question.value = cardData.question; // Isi input pertanyaan dengan data lama
    answer.value = cardData.answer; // Isi input jawaban dengan data lama
    container.classList.add("hide"); // Sembunyikan halaman utama
    cardContainer.classList.add("hide"); // Sembunyikan daftar kartu
    addQuestionCard.classList.remove("hide"); // Tampilkan form edit
});

  const deleteButton = document.createElement("button"); // Tombol delete
  deleteButton.className = "delete"; // Class delete
  deleteButton.innerHTML = `<i class="fa-solid fa-trash-can"></i>`; // Icon delete
  deleteButton.addEventListener("click", () => { // Event delete
    modifyElement(deleteButton); // Panggil fungsi hapus
  });

  buttonsCon.appendChild(editButton); // Tambahkan tombol edit
  buttonsCon.appendChild(deleteButton); // Tambahkan tombol delete
  div.appendChild(buttonsCon); // Tambahkan tombol ke kartu
  listCard[0].appendChild(div); // Tambahkan kartu ke list
}

const modifyElement = async (element) => { // Fungsi hapus kartu
  const parentDiv = element.parentElement.parentElement; // Ambil elemen kartu
  const cardId = parentDiv.getAttribute("data-id"); // Ambil ID kartu

  if (confirm("Yakin ingin menghapus kartu ini?")) { // Konfirmasi hapus
    try {
      const response = await fetch(`${API_URL}?id=${cardId}`, { method: "DELETE" }); // Request DELETE
      if (!response.ok) throw new Error("DELETE gagal"); // Cek error

      parentDiv.remove(); // Hapus dari DOM
      await initialDisplay(); // Refresh daftar kartu
    } catch (error) {
      alert("Gagal menghapus kartu"); // Pesan error
      console.error(error); // Log error
    }
  }
};

initialDisplay(); // Jalankan saat halaman pertama kali dimuat