export type Article = {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  thumbnail: string;
  category: string;
  author: string;
  publishedAt: string;
  featured?: boolean;
};

export const articles: Article[] = [
  {
    slug: "what-is-islam",
    title: "What Is Islam?",
    excerpt:
      "Discover the foundations of Islam, its central beliefs, and what it means to worship one God.",
    content:
      "Islam is a monotheistic faith centered on the worship of one God, Allah, and following the guidance revealed through His prophets, including Muhammad ﷺ. The word Islam conveys submission to God, and its teachings emphasize faith, prayer, charity, justice, good character, and compassion. Muslims believe the Qur'an is the final revelation from God.",
    thumbnail: "/assets/bluebg.jpg",
    category: "Foundations of Islam",
    author: "Islamic Information Centre Kenya",
    publishedAt: "2026-01-15",
    featured: true,
  },
  {
    slug: "is-islam-terrorism",
    title: "Is Islam Terrorism?",
    excerpt:
      "Explore the distinction between the teachings of Islam and the actions of individuals or groups.",
    content:
      "Islam and terrorism are not synonymous. Islam teaches the sanctity of human life, justice, mercy, and accountability for one's actions. Understanding Islam through its primary teachings provides a more accurate picture of the faith.",
    thumbnail: "/assets/bluebg.jpg",
    category: "Misconceptions",
    author: "Islamic Information Centre Kenya",
    publishedAt: "2026-01-20",
  },
  {
    slug: "standing-with-the-truth",
    title: "Standing With the Truth",
    excerpt:
      "Why sincere inquiry, honesty, and seeking reliable knowledge matter when searching for truth.",
    content:
      "Standing with the truth requires honesty, courage, and a willingness to seek knowledge even when it challenges our assumptions. Seeking the truth begins with sincere questions, reliable knowledge, reflection, and a commitment to follow evidence wherever it leads.",
    thumbnail: "/assets/bluebg.jpg",
    category: "Seeking Knowledge",
    author: "Islamic Information Centre Kenya",
    publishedAt: "2026-02-01",
  },
  {
    slug: "why-learn-about-islam",
    title: "Why Learn About Islam?",
    excerpt:
      "An invitation to learn about Islam directly, ask questions, and move beyond assumptions.",
    content:
      "Learning about Islam provides an opportunity to understand its beliefs, practices, history, and worldview directly rather than relying on assumptions or second-hand portrayals. Islam encourages the pursuit of knowledge and invites people to reflect, ask questions, and seek understanding.",
    thumbnail: "/assets/bluebg.jpg",
    category: "Discover Islam",
    author: "Islamic Information Centre Kenya",
    publishedAt: "2026-02-10",
  },
];
