import { apiRequest } from "./apiHandlers";

export const getCats = async () => {
  const URL = "https://cataas.com/api/cats?limit=10&skip=0";
  const response = await apiRequest(URL);

  const catId = response.map((item: any) => {
    return item.id;
  });

  const catURL = catId.map((id: string) => {
    return `https://cataas.com/cat/${id}`;
  });

  // console.log(response)
  // console.log(catId)
  // console.log(catURL)

  return catURL;
};

export const catName = () => {
  const names = [
    // Snacks & Food
    "Samosa",
    "Kaju",
    "Laddoo",
    "Jalebi",
    "Poha",
    "Biryani",
    "Pakoda",
    "Gulab",
    "Chai",
    "Paneer",
    "Barfi",
    "Papad",
    "Kulfi",
    "Dhokla",
    "Bhel",
    "Rasgulla",
    "Nimbu",
    "Ghee",

    // Classic Desi Nicknames
    "Chintu",
    "Pappu",
    "Bablu",
    "Guddu",
    "Munna",
    "Chhotu",
    "Pinky",
    "Bunty",
    "Golu",
    "Tinku",
    "Bittu",
    "Lallu",

    // Funny / Punny Cat Names
    "Billu",
    "Sheru",
    "Billa Don",
    "Meowli",
    "Catrina",
    "Purrdeep",
    "Pawankalyan",
    "Meowhendra",
    "Sir Billu",
    "Chatori",
    "Nautanki",
    "Badmash",
    "Kumbhkaran",
    "Feku",
  ];

  return names[Math.floor(Math.random() * names.length)];
};

interface CatItem {
  id: string;
  tags: string[];
  mimetype: string;
  createdAt: string;
}

export const getRandomCatUrls = (() => {
  let catURL: string[] = [];
  let fetching: Promise<void> | null = null;

  return async (): Promise<string> => {
    if (catURL.length === 0) {
      if (!fetching) {
        fetching = (async () => {
          const URL = "https://cataas.com/api/cats?limit=100&skip=0";
          const response: CatItem[] = await apiRequest(URL);

          if (!Array.isArray(response) || response.length === 0) {
            catURL = [];
            return;
          }

          catURL = [
            ...new Set(response.map((item) => `https://cataas.com/cat/${item.id}`)),
          ];

          // Fisher-Yates shuffle
          for (let i = catURL.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [catURL[i], catURL[j]] = [catURL[j], catURL[i]];
          }
        })();
      }

      try {
        await fetching;
      } finally {
        fetching = null;
      }
    }

    if (catURL.length === 0) return "";

    return catURL.pop()!;
  };
})();

