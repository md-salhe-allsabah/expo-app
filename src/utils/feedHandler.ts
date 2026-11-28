import { apiRequest } from "./apiHandlers";
import { catName, getRandomCatUrls } from "./catHandlers";

export const feed = async (page: number, limit: number) => {
  // Create an array of `limit` promises by calling getSingleFeed()
  const requests = Array.from({ length: limit }, () => getSingleFeed());

  // Wait for all feed items to resolve at the same time
  const feedList = await Promise.all(requests);

//   console.log(feedList)
  return feedList;
};


export const getSingleFeed = async () => {
  const userName = catName();
  const userImage = await getRandomCatUrls();

  // Fetch location and joke in parallel for faster loading
  const [getLocation, getJokes] = await Promise.all([
    apiRequest("https://api.postcodes.io/random/places"),
    apiRequest("https://abhi-api.vercel.app/api/fun/jdev"),
  ]);

  const punchline = getJokes.result.punchline;
  const setup = getJokes.result.setup;

  const city = getLocation.result.name_1;
  const country = getLocation.result.region; // Note: getLocation.result.country holds "England" if you want the actual country
  const count = Math.floor(Math.random() * (5 - 3 + 1)) + 3;

  const imageUrl = Array(count).fill(await getRandomCatUrls());

  return {
    userName,
    userImage,
    city,
    country,
    setup,
    punchline,
    imageUrl,
  };
};


