import Image from "next/image";

const articles = [
  {
    key: "what-is-islam",
    title: "What Is Islam?",
    thumbnail: "/assets/bluebg.jpg",
    isFeatured: true,
    content:
      "Islam is a monotheistic faith centered on the worship of one God, Allah, and following the guidance revealed through His prophets, including Muhammad ﷺ. The word Islam conveys submission to God, and its teachings emphasize faith, prayer, charity, justice, good character, and compassion. Muslims believe the Qur'an is the final revelation from God and that Islam calls humanity to live with purpose, responsibility, and devotion to its Creator.",
    author: "Islamic Information Centre Kenya",
  },
  {
    key: "is-islam-terrorism",
    title: "Is Islam Terrorism?",
    thumbnail: "/assets/bluebg.jpg",
    isFeatured: false,
    content:
      "Islam and terrorism are not synonymous. Islam teaches the sanctity of human life, justice, mercy, and accountability for one's actions. Terrorism refers to the deliberate use of violence against civilians or others to create fear and achieve political or ideological aims. While individuals or groups may claim Islamic justification for violence, their actions and interpretations should not be treated as representative of Islam or Muslims as a whole. Understanding Islam through its primary teachings and the lives of its followers provides a more accurate picture of the faith.",
    author: "Islamic Information Centre Kenya",
  },
  {
    key: "standing-with-the-truth",
    title: "Standing With the Truth",
    thumbnail: "/assets/bluebg.jpg",
    isFeatured: false,
    content:
      "Standing with the truth requires honesty, courage, and a willingness to seek knowledge even when it challenges our assumptions. Islam encourages believers to speak truthfully, uphold justice, and avoid allowing prejudice or personal interests to distort what is right. Seeking the truth begins with sincere questions, reliable knowledge, reflection, and a commitment to follow evidence wherever it leads. For Muslims, truth is ultimately connected to obedience to Allah and living according to His guidance.",
    author: "Islamic Information Centre Kenya",
  },
  {
    key: "why-learn-about-islam",
    title: "Why Learn About Islam?",
    thumbnail: "/assets/bluebg.jpg",
    isFeatured: false,
    content:
      "Learning about Islam provides an opportunity to understand its beliefs, practices, history, and worldview directly rather than relying on assumptions or second-hand portrayals. Whether someone is Muslim, interested in Islam, or simply seeking to understand a major world faith, sincere learning can create room for meaningful questions and respectful dialogue. Islam encourages the pursuit of knowledge and invites people to reflect, ask questions, and seek understanding with an open and sincere mind.",
    author: "Islamic Information Centre Kenya",
  },
];

const LearnIslam = () => {
  const featuredArticle = articles.find(({ isFeatured }) => isFeatured);

  if (!featuredArticle) return null;

  const { title, thumbnail } = featuredArticle;

  return (
    <div
      className="relative flex w-full min-h-screen flex-col items-center"
      id="learn-islam"
    >
      {/* Background */}
      <img
        src="../assets/bluebg.png"
        alt=""
        className="absolute inset-0 z-10 h-fit w-screen "
      />

      <div className="relative z-20 mt-9">
        {/* Content */}
        <div className="text-white flex flex-col w-[90vw] justify-between items-center">
          {/* heading */}
          <div className=" heading w-full pb-[5vh] text-center">
            <div className=" py-1 px-2 border-cyan-400 border-2 w-fit mx-auto">
              <span className=" font-plex  font-bold text-orange-400">
                SEEK THE TRUTH AND IT SHALL SET YOU FREE
              </span>
            </div>
            <span className=" text-cyan-300 [-webkit-text-stroke:1px_cyan] font-plex font-extrabold  text-[1.8rem] sm:text-[3rem]">
              A LITTLE READ
            </span>
            <span className=" text-orange-500 font-plex font-extrabold  text-[1.8rem] sm:text-[3rem]">
              &nbsp;ABOUT ISLAM
            </span>
          </div>
          <div className=" flex flex-col md:flex-row justify-between w-[90vw] ">
            <div className=" items-center">
              <div className="relative w-full [@media(min-width:850px)]:w-[50vw] h-[60vh] border-orange-500 border-2 ">
                <Image
                  src={thumbnail}
                  alt={title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />

                <div className="absolute left-2 right-2 bottom-2">
                  <div className="rounded-xl bg-[rgba(3,7,18,0.30)] p-6 backdrop-blur-lg shadow-lg">
                    <span className="mb-3 inline-block rounded-md bg-primary-600 px-2.5 py-1 text-sm font-medium text-white-100">
                      Islam
                    </span>

                    <h3 className="text-xl font-bold leading-normal text-white-100">
                      {title}
                    </h3>
                  </div>
                </div>
              </div>
              <div className=" mt-4 ">
                <button className="mx-5 text-[#0b0257] font-['Plex_Sans',sans-serif] font-bold bg-orange-400 p-2 border-2 border-white w-[70%] sm:w-[40vw] flex items-center justify-center gap-2">
                  READ MORE ARTICLES
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 [@media(max-width:640px)]: mt-4">
              {articles.slice(0, 2).map((article) => (
                <div
                  key={article.key}
                  className="relative w-full [@media(min-width:700px)]:w-[30vw] h-[30vh] border-2 border-cyan-300"
                >
                  <Image
                    src={article.thumbnail}
                    alt={article.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />

                  <div className="absolute left-2 right-2 bottom-2">
                    <div className="rounded-xl bg-[rgba(3,7,18,0.30)] p-6 backdrop-blur-lg shadow-lg">
                      <span className="mb-3 inline-block rounded-md bg-primary-600 px-2.5 py-1 text-sm font-medium text-white-100">
                        Islam
                      </span>

                      <h3 className="text-xl font-bold leading-normal text-white-100">
                        {article.title}
                      </h3>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <div
                key={article.key}
                className="relative w-full max-w-85 h-112.5 overflow-hidden rounded-[20px]"
              >
                <Image
                  src={article.thumbnail}
                  alt={article.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />

                <div className="absolute left-2 right-2 bottom-2">
                  <div className="rounded-xl bg-[rgba(3,7,18,0.30)] p-6 backdrop-blur-lg shadow-lg">
                    <span className="mb-3 inline-block rounded-md bg-primary-600 px-2.5 py-1 text-sm font-medium text-white-100">
                      Islam
                    </span>

                    <h3 className="text-xl font-bold leading-normal text-white-100">
                      {article.title}
                    </h3>
                  </div>
                </div>
              </div>
            ))}
          </div> */}
        </div>
      </div>
    </div>
  );
};

export default LearnIslam;
