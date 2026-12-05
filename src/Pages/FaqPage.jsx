import { useState } from "react";

const FAQ_ITEMS = [
  // Platform & Catalog
  {
    category: "Platform & Movies",
    question: "What is KNN Tamil Cinema Recommendation?",
    answer:
      "KNN is a Tamil movie discovery and recommendation platform that lets you browse curated Tamil films across eras (80s, 90s, 2000s, 2010s, and latest releases), watch trailers or full streams via YouTube integration, and track your watch history.",
  },
  {
    category: "Platform & Movies",
    question: "How many Tamil movies are available in the catalog?",
    answer:
      "The catalog features 100 handpicked Tamil cinema classics and modern hits spanning multiple decades, with regular additions planned.",
  },
  {
    category: "Platform & Movies",
    question: "What does 'Movie is not available! Updated soon' mean when I search?",
    answer:
      "That message appears when the title you typed does not match any of the currently indexed 100 movies in MoviesList. Try typing a few letters and picking a suggestion directly from the search dropdown.",
  },
  {
    category: "Platform & Movies",
    question: "Can I browse movies by era or release decade?",
    answer:
      "Yes. On the Home page, movies are grouped and labeled with their release year and era (such as 90s or 2000s) so you can jump straight to classics or recent releases.",
  },
  {
    category: "Platform & Movies",
    question: "Is KNN free to use?",
    answer:
      "Yes, browsing movies, getting recommendations, creating an account, and saving your watch history are completely free.",
  },

  // Recommendations & Playback
  {
    category: "Recommendations & Playback",
    question: "How does the KNN recommendation engine suggest movies?",
    answer:
      "It uses a K-Nearest Neighbors (KNN) similarity approach based on movie attributes such as era, genre, and viewing patterns to surface Tamil films closest to the one you select.",
  },
  {
    category: "Recommendations & Playback",
    question: "Where do the movie videos and posters come from?",
    answer:
      "Movie titles and release years are matched dynamically against the YouTube Data API when you open a movie or view your Watch History to fetch official thumbnails and video playback details.",
  },
  {
    category: "Recommendations & Playback",
    question: "Why does a movie occasionally open without a video or thumbnail?",
    answer:
      "If the YouTube API quota limit is reached for the day or a video is region-restricted/unavailable, the watch page still opens with the movie details so you can retry later.",
  },
  {
    category: "Recommendations & Playback",
    question: "Can I rewatch a movie directly from my Watch History?",
    answer:
      "Yes. Open the History tab in the top navigation bar and click any movie card (or 'Watch Again →') to launch it immediately.",
  },
  {
    category: "Recommendations & Playback",
    question: "Does KNN support mobile and tablet screens?",
    answer:
      "Yes. The layout, navigation bar, movie cards, and history list automatically adapt to desktop, tablet, and mobile viewports.",
  },

  // Account & Profile
  {
    category: "Account & Profile",
    question: "Do I need an account to browse movies?",
    answer:
      "No. You can search and watch movies as a guest, though signing in is required to save and sync your personal Watch History.",
  },
  {
    category: "Account & Profile",
    question: "How do I create an account or sign in?",
    answer:
      "Click 'Profile / Login' in the top navigation bar, switch between Login and Register, and enter your name, email address, and password.",
  },
  {
    category: "Account & Profile",
    question: "Why does the navbar show 'Profile (Your Name)' after logging in?",
    answer:
      "Once signed in, your session is stored locally in the browser and the navbar displays your registered name along with a Logout button.",
  },
  {
    category: "Account & Profile",
    question: "How do I log out of my account?",
    answer:
      "Click the 'Logout' button on the right side of the navigation bar or inside your Profile page to clear your local session.",
  },
  {
    category: "Account & Profile",
    question: "What happens if I open History while logged out?",
    answer:
      "You will be redirected to the Login / Register page first. Once you sign in, your saved watch log loads automatically.",
  },

  // Watch History & Technical
  {
    category: "Watch History & Support",
    question: "How is my Watch History stored?",
    answer:
      "Every time you open a movie while signed in, your email, movie title, and local timestamp are saved to a MySQL database through a Spring WebFlux (R2DBC) backend.",
  },
  {
    category: "Watch History & Support",
    question: "Are my watch timestamps shown in Indian Standard Time (IST)?",
    answer:
      "Yes. Timestamps are recorded using your local system clock and formatted in 12-hour IST format (for example, '04 Dec 2026, 01:27 pm').",
  },
  {
    category: "Watch History & Support",
    question: "Why did a movie appear twice in my Watch History?",
    answer:
      "Each time you click a movie to watch it, a new watch event with its exact timestamp is logged so you can see every session in reverse-chronological order.",
  },
  {
    category: "Watch History & Support",
    question: "What should I do if History shows 'Failed to fetch'?",
    answer:
      "Ensure the Spring Boot backend server is running on port 9091, MySQL is active, and CORS is enabled for http://localhost:5173.",
  },
  {
    category: "Watch History & Support",
    question: "What is the Downloads tab in the navigation bar?",
    answer:
      "The Downloads section is reserved for offline watchlist/download management and will be rolled out in an upcoming update.",
  },
];

const CATEGORIES = [
  "All",
  "Platform & Movies",
  "Recommendations & Playback",
  "Account & Profile",
  "Watch History & Support",
];

export default function FaqPage({ onBack }) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [openIndex, setOpenIndex] = useState(0);

  const visibleFaqs = FAQ_ITEMS.filter((item) => {
    const matchesCategory =
      selectedCategory === "All" || item.category === selectedCategory;
    const q = searchTerm.trim().toLowerCase();
    const matchesText =
      !q ||
      item.question.toLowerCase().includes(q) ||
      item.answer.toLowerCase().includes(q);
    return matchesCategory && matchesText;
  });

  const toggleItem = (idx) => {
    setOpenIndex((prev) => (prev === idx ? -1 : idx));
  };

  return (
    <section className="knn-faq-page" aria-label="Frequently Asked Questions">
      <div className="knn-history-header">
        <div>
          <span className="knn-auth-badge">HELP & FAQ</span>
          <h1>Frequently Asked Questions</h1>
          <p>
            Everything you need to know about KNN Tamil Movie Recommendations,
            Watch History, and your account.
          </p>
        </div>

        <button type="button" className="knn-auth-back" onClick={onBack}>
          ← Back to Movies
        </button>
      </div>

      <div className="knn-faq-controls">
        <input
          type="text"
          className="knn-faq-search"
          placeholder="Filter 20 questions by keyword..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setOpenIndex(0);
          }}
        />

        <div className="knn-faq-tabs" role="tablist" aria-label="FAQ categories">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat}
              className={`knn-faq-tab ${
                selectedCategory === cat ? "knn-faq-tab--active" : ""
              }`}
              onClick={() => {
                setSelectedCategory(cat);
                setOpenIndex(0);
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {visibleFaqs.length === 0 ? (
        <div className="knn-history-empty">
          <h3>No matching questions</h3>
          <p>Try clearing the filter or switching back to All categories.</p>
          <button
            type="button"
            className="knn-auth-submit"
            onClick={() => {
              setSearchTerm("");
              setSelectedCategory("All");
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="knn-faq-list">
          {visibleFaqs.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.question}
                className={`knn-faq-item ${isOpen ? "knn-faq-item--open" : ""}`}
              >
                <button
                  type="button"
                  className="knn-faq-question"
                  aria-expanded={isOpen}
                  onClick={() => toggleItem(idx)}
                >
                  <div className="knn-faq-q-left">
                    <span className="knn-faq-num">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <span className="knn-faq-cat-pill">{item.category}</span>
                      <h3>{item.question}</h3>
                    </div>
                  </div>
                  <span className="knn-faq-toggle">{isOpen ? "−" : "+"}</span>
                </button>

                {isOpen && <p className="knn-faq-answer">{item.answer}</p>}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}