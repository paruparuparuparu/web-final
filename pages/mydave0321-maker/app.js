
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const bookList = document.getElementById("bookList");
const statusText = document.getElementById("status");

searchForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const query = searchInput.value.trim();

  if (query) {
    searchBooks(query);
  }
});

async function searchBooks(query) {
  bookList.innerHTML = "";
  statusText.textContent = "도서 정보를 검색하고 있습니다.";

  try {
    const url =
      "https://www.googleapis.com/books/v1/volumes?q=" +
      encodeURIComponent(query) +
      "&maxResults=12&key=" +
      encodeURIComponent(KEYS.BOOKS_KEY);

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("API 오류: " + response.status);
    }

    const data = await response.json();

    if (!data.items || data.items.length === 0) {
      statusText.textContent = "검색 결과가 없습니다.";
      return;
    }

    statusText.textContent =
      '"' + query + '" 검색 결과: ' +
      data.items.length + "권 표시";

    data.items.forEach(function (item) {
      const book = item.volumeInfo || {};

      const card = document.createElement("article");
      card.className = "book-card";

      const image = document.createElement("img");
      image.alt = book.title || "도서 표지";
      image.loading = "lazy";

      const thumbnail = book.imageLinks?.thumbnail;

      if (thumbnail) {
        image.src = thumbnail.replace(/^http:/, "https:");
        image.onerror = function () {
          image.hidden = true;
        };
      } else {
        image.hidden = true;
      }

      const title = document.createElement("h3");
      title.textContent = book.title || "제목 없음";

      const author = document.createElement("p");
      author.textContent =
        "저자: " + (book.authors?.join(", ") || "정보 없음");

      const publisher = document.createElement("p");
      publisher.textContent =
        "출판사: " + (book.publisher || "정보 없음");

      const date = document.createElement("p");
      date.textContent =
        "출판일: " + (book.publishedDate || "정보 없음");

      card.append(image, title, author, publisher, date);

      if (book.infoLink && /^https?:\/\//i.test(book.infoLink)) {
        const link = document.createElement("a");
        link.href = book.infoLink;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "도서 상세 정보";
        card.appendChild(link);
      }

      bookList.appendChild(card);
    });

  } catch (error) {
    statusText.textContent =
      "도서 정보를 불러오지 못했습니다. " + error.message;

    console.error(error);
  }
}
