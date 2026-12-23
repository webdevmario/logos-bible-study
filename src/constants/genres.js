import { ALL_BOOKS } from "./books";

/** The usual groupings of Bible books by type of writing, with a few words on what's in each book. */
const GROUPS = [
  {
    name: "Law",
    description: "Israel's beginnings, plus the rules it lived by",
    books: {
      Genesis: "Origin stories and a family saga",
      Exodus: "An escape story, then laws and building plans",
      Leviticus: "Rules for worship and daily life",
      Numbers: "Head counts and desert stories",
      Deuteronomy: "Moses' farewell speeches",
    },
  },
  {
    name: "History",
    description: "Read these like a story, start to finish",
    books: {
      Joshua: "Battles and dividing up the land",
      Judges: "Wild hero stories",
      Ruth: "A short story of loyalty and love",
      "1 Samuel": "The first kings, and young David",
      "2 Samuel": "David's rise and troubles as king",
      "1 Kings": "Solomon, a split kingdom, and Elijah",
      "2 Kings": "Elisha, and the fall of both kingdoms",
      "1 Chronicles": "Family lists, then David's reign retold",
      "2 Chronicles": "Judah's kings retold",
      Ezra: "Coming home from exile, with official letters",
      Nehemiah: "A memoir of rebuilding Jerusalem's walls",
      Esther: "A palace thriller with dark humor",
      Acts: "Adventures and speeches of the first Christians",
    },
  },
  {
    name: "Wisdom and poetry",
    description: "Read a little at a time",
    books: {
      Job: "A debate in verse about suffering",
      Psalms: "Songs of praise, grief and thanks",
      Proverbs: "Short sayings about living well",
      Ecclesiastes: "One person's search for meaning",
      "Song of Solomon": "Love poems",
    },
  },
  {
    name: "Prophets",
    description: "Warnings and hope, mostly in poetry",
    books: {
      Isaiah: "Poems of judgment, comfort and a coming king",
      Jeremiah: "Warnings and personal laments",
      Lamentations: "Five poems mourning Jerusalem",
      Ezekiel: "Strange visions and acted-out messages",
      Daniel: "Court stories, then symbolic visions",
      Hosea: "A troubled marriage as a picture of Israel",
      Joel: "A locust plague and a promise",
      Amos: "Anger at injustice to the poor",
      Obadiah: "One page against the nation of Edom",
      Jonah: "A short story about a reluctant prophet",
      Micah: "Injustice, and hope from Bethlehem",
      Nahum: "A poem on the fall of Nineveh",
      Habakkuk: "A prophet questions God, and gets answers",
      Zephaniah: "A day of judgment, then singing",
      Haggai: "A push to finish the temple",
      Zechariah: "Night visions and hope for Jerusalem",
      Malachi: "An argument between God and Israel",
    },
  },
  {
    name: "Gospels",
    description: "Four accounts of the life of Jesus",
    books: {
      Matthew: "Long teaching sections, including the Sermon on the Mount",
      Mark: "The shortest and fastest",
      Luke: "The Christmas story and many parables",
      John: "Long conversations, and the most poetic",
    },
  },
  {
    name: "Letters",
    description: "Written to early churches and their leaders",
    books: {
      Romans: "Paul's fullest explanation of his message",
      "1 Corinthians": "Advice for a divided church, and the love chapter",
      "2 Corinthians": "Paul defends himself, very personally",
      Galatians: "A heated case for freedom",
      Ephesians: "Unity in the church",
      Philippians: "A warm thank-you from prison",
      Colossians: "Who Christ is, and how to live",
      "1 Thessalonians": "Encouragement for a new church",
      "2 Thessalonians": "Clearing up confusion about the end",
      "1 Timothy": "How to lead a church",
      "2 Timothy": "A mentor's farewell",
      Titus: "Setting up churches on Crete",
      Philemon: "A one-page plea for a slave named Onesimus",
      Hebrews: "Closer to a sermon than a letter",
      James: "Blunt, practical advice",
      "1 Peter": "Hope during hard times",
      "2 Peter": "A warning about false teachers",
      "1 John": "A reflection on love and light",
      "2 John": "A short note on truth and love",
      "3 John": "A personal note about hospitality",
      Jude: "A short, fierce warning",
    },
  },
  {
    name: "Visions",
    description: "Dreamlike and full of symbols",
    books: {
      Revelation: "Letters to seven churches, then visions of the end",
    },
  },
];

/** [{ name, description, books: [{ book, about }] }], with books in Bible order. */
export const GENRES = GROUPS.map((group) => ({
  ...group,
  books: ALL_BOOKS.filter((b) => b.name in group.books).map((book) => ({
    book,
    about: group.books[book.name],
  })),
}));
