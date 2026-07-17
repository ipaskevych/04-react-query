import axios from "axios";
import type { Movie } from "../types/movie";

const instance = axios.create({
  baseURL: import.meta.env.VITE_TMDB_API_URL,
  headers: {
    Authorization: `Bearer ${import.meta.env.VITE_TMDB_TOKEN}`,
  },
});

// Обновляем интерфейс ответа от API: теперь нам нужны и результаты, и общее количество страниц
interface FetchMoviesResponse {
  results: Movie[];
  total_pages: number;
}

// Изменяем функцию: теперь она принимает объект параметров с query и page
export const fetchMovies = async (
  query: string,
  page: number = 1
): Promise<FetchMoviesResponse> => {
  const response = await instance.get<FetchMoviesResponse>("/search/movie", {
    params: {
      query,
      page, // Передаем номер страницы в API
      include_adult: false,
      language: "en-US",
    },
  });
  
  // Возвращаем весь объект данных, чтобы в компоненте иметь доступ к total_pages
  return response.data;
};