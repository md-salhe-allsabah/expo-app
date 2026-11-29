import { apiRequest } from "./apiHandlers";
import { catName, getRandomCatUrls } from "./catHandlers";

interface PostcodeResponse {
  status: number;
  result: {
    name_1: string;
    region: string;
    country: string;
  };
}

interface JokeResponse {
  status: boolean;
  result: {
    setup: string;
    punchline: string;
  };
}

const FALLBACK_LOCATIONS = [
  { city: "London", country: "England" },
  { city: "Edinburgh", country: "Scotland" },
  { city: "Manchester", country: "North West" },
  { city: "Oxford", country: "South East" },
];

const FALLBACK_JOKES = [
  {
    setup: "Why was the algorithm sad?",
    punchline: "It lost its flow.",
  },
  {
    setup: "Why do programmers prefer dark mode?",
    punchline: "Because light attracts bugs.",
  },
  {
    setup: "How many programmers does it take to change a light bulb?",
    punchline: "None, that's a hardware problem.",
  },
];

export const feed = async (page: number, limit: number) => {
  const feedList = [];
  const BATCH_SIZE = 3; // Ek saath 10 ki jagah 3-3 karke bhejenge taaki network drop na ho

  for (let i = 0; i < limit; i += BATCH_SIZE) {
    const currentBatchCount = Math.min(BATCH_SIZE, limit - i);
    const batchRequests = Array.from({ length: currentBatchCount }, () =>
      getSingleFeed()
    );
    const batchResults = await Promise.all(batchRequests);
    feedList.push(...batchResults);
  }

  return feedList;
};

export const getSingleFeed = async () => {
  const userName = catName();
  const count = Math.floor(Math.random() * (5 - 3 + 1)) + 3;

  // Location, joke aur saari cat images ek saath fetch karein
  const [getLocation, getJokes, userImage, ...postImages] = await Promise.all([
    apiRequest<PostcodeResponse>("https://api.postcodes.io/random/places"),
    apiRequest<JokeResponse>("https://abhi-api.vercel.app/api/fun/jdev"),
    getRandomCatUrls(),
    ...Array.from({ length: count }, () => getRandomCatUrls()),
  ]);

  // Agar joke API fail (null) ho toh fallback joke use karein
  const fallbackJoke =
    FALLBACK_JOKES[Math.floor(Math.random() * FALLBACK_JOKES.length)];
  const setup = getJokes?.result?.setup || fallbackJoke.setup;
  const punchline = getJokes?.result?.punchline || fallbackJoke.punchline;

  // Agar location API fail (null) ho toh fallback location use karein
  const fallbackLoc =
    FALLBACK_LOCATIONS[Math.floor(Math.random() * FALLBACK_LOCATIONS.length)];
  const city = getLocation?.result?.name_1 || fallbackLoc.city;
  const country = getLocation?.result?.region || fallbackLoc.country;

  // Empty/failed image URLs filter kar dein
  const imageUrl = postImages.filter(Boolean);

  return {
    userName,
    userImage,
    city,
    country,
    setup,
    punchline,
    imageUrl: imageUrl.length > 0 ? imageUrl : [userImage],
  };
};
