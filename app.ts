// --------- types ---------
type Song = {
  id: string;
  title: string;
  artist: string;
  album: string;
  genre: string;
  duration: string; // "mm:ss"
  favorite: boolean;
  playCount: number;
  coverUrl: string;
};
type Playlist = {
  name: string;
  songs: Song[];
  createdDate: Date;
  songCount: number;
};

// --------- sample data ---------
// For demo, add ~10 sample songs
const songsData: Song[] = [
  {
    id: "1",
    title: "City Lights",
    artist: "Aria Stone",
    album: "Midnight Groove",
    genre: "Jazz",
    duration: "3:45",
    favorite: false,
    playCount: 0,
    coverUrl: "https://picsum.photos/200/200?random=1"
  },
  {
    id: "2",
    title: "Solar Dream",
    artist: "Nova Wave",
    album: "Sunrise",
    genre: "Electronic",
    duration: "4:22",
    favorite: false,
    playCount: 0,
    coverUrl: "https://picsum.photos/200/200?random=2"
  },
  {
    id: "3",
    title: "Gentle Rain",
    artist: "Luna Harper",
    album: "Nature Songs",
    genre: "Acoustic",
    duration: "2:58",
    favorite: true,
    playCount: 0,
    coverUrl: "https://picsum.photos/200/200?random=3"
  },
  {
    id: "4",
    title: "Neon Haze",
    artist: "Aria Stone",
    album: "Midnight Groove",
    genre: "Jazz",
    duration: "4:11",
    favorite: false,
    playCount: 0,
    coverUrl: "https://picsum.photos/200/200?random=4"
  },
  {
    id: "5",
    title: "Weekend Run",
    artist: "Blake Reed",
    album: "Drive",
    genre: "Pop",
    duration: "3:07",
    favorite: true,
    playCount: 0,
    coverUrl: "https://picsum.photos/200/200?random=5"
  },
  {
    id: "6",
    title: "Breezy Beats",
    artist: "DJ Chill",
    album: "Summer Vibes",
    genre: "Electronic",
    duration: "4:40",
    favorite: false,
    playCount: 0,
    coverUrl: "https://picsum.photos/200/200?random=6"
  },
  {
    id: "7",
    title: "Fireflies",
    artist: "Luna Harper",
    album: "Night Garden",
    genre: "Indie",
    duration: "3:22",
    favorite: false,
    playCount: 0,
    coverUrl: "https://picsum.photos/200/200?random=7"
  },
  {
    id: "8",
    title: "Riverside",
    artist: "Blake Reed",
    album: "Drive",
    genre: "Pop",
    duration: "2:55",
    favorite: false,
    playCount: 0,
    coverUrl: "https://picsum.photos/200/200?random=8"
  },
  {
    id: "9",
    title: "Evergreen",
    artist: "Nova Wave",
    album: "Earth Tones",
    genre: "Electronic",
    duration: "3:30",
    favorite: true,
    playCount: 0,
    coverUrl: "https://picsum.photos/200/200?random=9"
  },
  {
    id: "10",
    title: "Daydreamer",
    artist: "DJ Chill",
    album: "Summer Vibes",
    genre: "Chill",
    duration: "3:10",
    favorite: false,
    playCount: 0,
    coverUrl: "https://picsum.photos/200/200?random=10"
  }
];

let currentSongs: Song[] = [...songsData]; // For filtered/visible songs
let currentSort: keyof Song = 'title';
let nowPlaying: Song | null = null;
let recentlyPlayed: [Song?, Song?, Song?, Song?, Song?] = [];

// --------- UI Elements ---------
const playlistGrid = document.getElementById('playlistGrid')!;
const genreFilter = document.getElementById('genreFilter') as HTMLSelectElement;
const artistFilter = document.getElementById('artistFilter') as HTMLSelectElement;
const sortBySelect = document.getElementById('sortBy') as HTMLSelectElement;
const searchBar = document.getElementById('searchBar') as HTMLInputElement;
const nowPlayingEl = document.getElementById('nowPlaying')!;
const recentlyPlayedEl = document.getElementById('recentlyPlayed')!;

// --------- Utility Functions ---------
function unique<T>(arr: T[]): T[] {
  return Array.from(new Set(arr));
}
function pad0(num: number): string {
  return num < 10 ? "0" + num : "" + num;
}

// --------- Filtering ---------
function filterByGenre(songs: Song[], genre: string): Song[] {
  return genre ? songs.filter(song => song.genre === genre) : songs;
}

function filterByArtist(songs: Song[], artist: string): Song[] {
  return artist ? songs.filter(song => song.artist === artist) : songs;
}

function searchSongs(songs: Song[], search: string): Song[] {
  if (!search) return songs;
  const q = search.toLowerCase();
  return songs.filter(song =>
    song.title.toLowerCase().includes(q)
    || song.artist.toLowerCase().includes(q)
    || song.album.toLowerCase().includes(q));
}

// --------- Sorting ---------
function sortBy(songs: Song[], key: keyof Song): Song[] {
  return [...songs].sort((a, b) => {
    if (key === 'duration') {
      // Sort by actual duration (minutes, seconds)
      const getSec = (d: string) => {
        const [m, s] = d.split(':').map(Number);
        return m * 60 + s;
      };
      return getSec(a.duration) - getSec(b.duration);
    }
    if (typeof a[key] === "string" && typeof b[key] === "string") {
      return (a[key] as string).localeCompare(b[key] as string);
    }
    if (typeof a[key] === "number" && typeof b[key] === "number") {
      return (a[key] as number) - (b[key] as number);
    }
    return 0;
  });
}

// --------- Playlist Rendering ---------



function renderPlaylistGrid(songs: Song[]) {
  console.log("Songs received:", songs);
  playlistGrid.innerHTML = '';
  if (songs.length === 0) {
    playlistGrid.innerHTML = `<p>No songs found.</p>`;
    return;
  }
  for (const song of songs) {
    const card = document.createElement('div');
    card.className = "song-card";
    card.innerHTML = `
      <img class="song-cover" src="${song.coverUrl}" alt="${song.title}" />
      <div class="song-details">
        <div class="song-title">${song.title}</div>
        <div class="song-meta">${song.artist} · ${song.album}</div>
        <div class="song-meta">${song.genre}</div>
        <div class="song-duration">⏱ ${song.duration}</div>
      </div>
      <div class="song-actions">
        <span class="favorite${song.favorite ? " fav-on" : ""}" data-id="${song.id}" title="${song.favorite ? 'Unfavorite' : 'Favorite'}">★</span>
        <span class="play-btn" data-id="${song.id}" title="Play">&#9658;</span>
      </div>
    `;
    playlistGrid.appendChild(card);
  }

  // Bind events for play & favorite
  playlistGrid.querySelectorAll('.play-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const songId = (e.currentTarget as HTMLElement).getAttribute('data-id');
      playSong(songId!);
    });
  });
  playlistGrid.querySelectorAll('.favorite').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const songId = (e.currentTarget as HTMLElement).getAttribute('data-id');
      toggleFavorite(songId!);
    });
  });
}

// --------- Now Playing & Recently Played ---------
function renderNowPlaying() {
  if (!nowPlaying) {
    nowPlayingEl.innerHTML = `<h3>Now Playing</h3><div>No song selected</div>`;
    return;
  }
  nowPlayingEl.innerHTML = `
    <h3>Now Playing</h3>
    <div class="np-title">${nowPlaying.title}</div>
    <div class="song-meta">${nowPlaying.artist} · ${nowPlaying.album}</div>
    <div class="song-duration">${nowPlaying.genre} · ${nowPlaying.duration}</div>
    <div style="margin-top:8px;font-size:0.96em; color:#84aaff;">Play Count: ${nowPlaying.playCount}</div>
  `;
}
function renderRecentlyPlayed() {
  recentlyPlayedEl.innerHTML = `
    <h3>Recently Played</h3>
    <ul class="recently-list">
      ${
        recentlyPlayed
          .filter(s => s)
          .map(song => `<li class="recent-item">${song!.title} <span style="color:#aaccff; font-size:0.92em;">&mdash; ${song!.artist}</span></li>`)
          .join("")
      }
    </ul>
  `;
}
function updateRecentlyPlayed(song: Song) {
  // Remove if already present
  const idx = recentlyPlayed.findIndex(s => s?.id === song.id);
  if (idx !== -1) recentlyPlayed.splice(idx, 1);
  // Add to start
  recentlyPlayed.unshift(song);
  // Truncate to 5
  if (recentlyPlayed.length > 5) recentlyPlayed.pop();
  renderRecentlyPlayed();
}
// --------- Event Handlers ---------
function playSong(songId: string) {
  const song = songsData.find(s => s.id === songId);
  if (!song) return;
  nowPlaying = song;
  song.playCount += 1;
  updateRecentlyPlayed(song);
  renderNowPlaying();
  renderPlaylistGrid(currentSongs);
}
function toggleFavorite(songId: string) {
  const song = songsData.find(s => s.id === songId);
  if (!song) return;
  song.favorite = !song.favorite;
  renderPlaylistGrid(currentSongs);
}

// --------- Populate Filters ---------
function populateFilters() {
  // Genre options
  const genres = unique(songsData.map(song => song.genre));
  genreFilter.innerHTML = `<option value="">All</option>` + genres.map(g => `<option value="${g}">${g}</option>`).join('');
  // Artist options
  const artists = unique(songsData.map(song => song.artist));
  artistFilter.innerHTML = `<option value="">All</option>` + artists.map(a => `<option value="${a}">${a}</option>`).join('');
}

// --------- Main update/render ---------
function updateSongList() {
  let filtered = songsData;
  const genre = genreFilter.value;
  const artist = artistFilter.value;
  const search = searchBar.value.trim();
  if (genre) filtered = filterByGenre(filtered, genre);
  if (artist) filtered = filterByArtist(filtered, artist);
  filtered = searchSongs(filtered, search);
  currentSort = sortBySelect.value as keyof Song;
  filtered = sortBy(filtered, currentSort);
  currentSongs = filtered;
  renderPlaylistGrid(currentSongs);
}

// --------- Init ---------
function main() {
  populateFilters();
  renderNowPlaying();
  renderRecentlyPlayed();
  renderPlaylistGrid(songsData);

  genreFilter.addEventListener('change', updateSongList);
  artistFilter.addEventListener('change', updateSongList);
  sortBySelect.addEventListener('change', updateSongList);
  searchBar.addEventListener('input', updateSongList);
}

document.addEventListener("DOMContentLoaded", main);