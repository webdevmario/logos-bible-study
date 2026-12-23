/**
 * "Bible highlights": the best-known stories and passages, for someone new to the Bible.
 * Each day has a note saying what it is and why it's famous.
 */

const p = (book, ...chapters) => chapters.map((chapter) => ({ book, chapter }));

const DAYS = [
  {
    label: "Creation, Eden, Cain and Abel",
    note: "Where the story starts: a good world, a broken rule, and the first murder.",
    passages: p("Genesis", 1, 2, 3, 4),
  },
  {
    label: "Noah and the flood",
    note: "The ark, the animals and the rainbow. Many ancient cultures tell a flood story.",
    passages: p("Genesis", 6, 7, 8, 9),
  },
  {
    label: "Abraham's call and his hardest test",
    note: "Jews, Christians and Muslims all look back to Abraham. In chapter 22, he nearly sacrifices his son.",
    passages: p("Genesis", 12, 22),
  },
  {
    label: "Joseph is sold by his brothers",
    note: "The special coat, the jealous brothers, and a false accusation in Egypt.",
    passages: p("Genesis", 37, 39),
  },
  {
    label: "Joseph rises and forgives",
    note: "Pharaoh's strange dreams take Joseph from prison to power. Then his brothers turn up.",
    passages: p("Genesis", 41, 45),
  },
  {
    label: "Moses and the burning bush",
    note: "A baby in a basket grows up to face Pharaoh.",
    passages: p("Exodus", 1, 2, 3),
  },
  {
    label: "Passover, the Red Sea and the Ten Commandments",
    note: "The escape from Egypt, the founding story of Israel. The laws after this are where many first-time readers stop.",
    passages: p("Exodus", 12, 14, 20),
  },
  {
    label: "Samson and Delilah",
    note: "Riddles, revenge and a famous haircut, from the wild days before Israel had kings.",
    passages: p("Judges", 14, 15, 16),
  },
  {
    label: "Ruth",
    note: "A short story about loyalty between two widows. One of two books in the Bible named after a woman.",
    passages: p("Ruth", 1, 2, 3, 4),
  },
  {
    label: "David and Goliath",
    note: "A shepherd boy is chosen as king, then takes on a giant.",
    passages: p("1 Samuel", 16, 17),
  },
  {
    label: "David and Bathsheba",
    note: "Israel's greatest king at his worst, and the prophet who tells him so.",
    passages: p("2 Samuel", 11, 12),
  },
  {
    label: "Elijah and the prophets of Baal",
    note: "A showdown with fire from heaven. Then an exhausted Elijah gets food, sleep and a quiet voice.",
    passages: p("1 Kings", 18, 19),
  },
  {
    label: "Esther becomes queen",
    note: "A palace thriller, and the story behind the Jewish holiday of Purim. The Hebrew version never mentions God.",
    passages: p("Esther", 1, 2, 3, 4, 5),
  },
  {
    label: "Esther saves her people",
    note: "The villain's plan backfires.",
    passages: p("Esther", 6, 7, 8, 9, 10),
  },
  {
    label: "Job",
    note: "Why do good people suffer? This is the opening, God's answer from the storm, and the ending. The debate in between is long.",
    passages: p("Job", 1, 2, 38, 42),
  },
  {
    label: "Three Psalms",
    note: "Songs and prayers. Psalm 23 is the famous one, and 117 is the shortest chapter in the Bible.",
    passages: p("Psalms", 23, 117, 139),
  },
  {
    label: "Proverbs",
    note: "Short sayings about living well. There's no story, so dip in anywhere.",
    passages: p("Proverbs", 3, 10),
  },
  {
    label: "Ecclesiastes",
    note: "Is anything worth it? Home of \"nothing new under the sun\" and \"a time for everything\".",
    passages: p("Ecclesiastes", 1, 3),
  },
  {
    label: "Song of Solomon",
    note: "Love poetry between a young man and woman, and not a shy one.",
    passages: p("Song of Solomon", 2, 8),
  },
  {
    label: "Daniel in Babylon",
    note: "The fiery furnace, the writing on the wall, and the lions' den.",
    passages: p("Daniel", 3, 5, 6),
  },
  {
    label: "Jonah",
    note: "The big fish is only part of it. The real surprise is who gets mercy, and who's angry about it.",
    passages: p("Jonah", 1, 2, 3, 4),
  },
  {
    label: "Malachi",
    note: "The last book of the Old Testament in Christian Bibles, and a short taste of the prophets.",
    passages: p("Malachi", 1, 2, 3, 4),
  },
  {
    label: "The birth of Jesus",
    note: "The Christmas story in Luke, then John's poetic opening: \"In the beginning was the Word\".",
    passages: [...p("Luke", 2), ...p("John", 1)],
  },
  {
    label: "The Sermon on the Mount",
    note: "Jesus' best-known teaching: the Beatitudes, the Lord's Prayer, and \"turn the other cheek\".",
    passages: p("Matthew", 5, 6, 7),
  },
  {
    label: "The Good Samaritan and the Prodigal Son",
    note: "Two of the most retold stories Jesus told.",
    passages: p("Luke", 10, 15),
  },
  {
    label: "The Last Supper, the cross and the empty tomb",
    note: "The center of the Christian story. Mark is the shortest Gospel, and many scholars think it was written first.",
    passages: p("Mark", 14, 15, 16),
  },
  {
    label: "The first Christians",
    note: "Acts is Luke's sequel. The church begins at Pentecost, and its fiercest enemy changes sides.",
    passages: p("Acts", 2, 9),
  },
  {
    label: "Paul on love",
    note: "How to live with other people, then \"love is patient, love is kind\", heard at many weddings.",
    passages: [...p("Romans", 12, 13), ...p("1 Corinthians", 13)],
  },
  {
    label: "Three short letters",
    note: "Paul asks a slave owner to welcome a man back as a brother. James says faith needs action. John says God is love.",
    passages: [...p("Philemon", 1), ...p("James", 2), ...p("1 John", 4)],
  },
  {
    label: "Revelation",
    note: "A strange vision that readers still argue over: the four horsemen, the mark of the beast, and a new heaven and earth.",
    passages: p("Revelation", 6, 13, 21),
  },
];

export const HIGHLIGHTS_PLAN = {
  id: "bible-highlights",
  title: "Bible highlights in 30 days",
  description:
    "New to the Bible, or just curious? Read the famous stories, poems and letters without the long laws and family lists.",
  duration: DAYS.length,
  category: "beginner",
  readings: DAYS.map((day, i) => ({ day: i + 1, ...day })),
};
