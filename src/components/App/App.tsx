import { useState, useEffect } from "react";
import { Toaster, toast } from "react-hot-toast";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import ReactPaginate from "react-paginate";

import SearchBar from "../SearchBar/SearchBar";
import MovieGrid from "../MovieGrid/MovieGrid";
import Loader from "../Loader/Loader";
import ErrorMessage from "../ErrorMessage/ErrorMessage";
import MovieModal from "../MovieModal/MovieModal";

import { fetchMovies } from "../../services/movieService";
import type { Movie } from "../../types/movie";
import css from "./App.module.css";

// Фикс для типизации react-paginate в Vite/TS
const Paginate = (ReactPaginate as any).default || ReactPaginate;

export default function App() {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  // Используем React Query v5 с поддержкой сохранения старых данных при пагинации
  const { data, isLoading, isError } = useQuery({
    queryKey: ["movies", searchQuery, page],
    queryFn: () => fetchMovies(searchQuery, page),
    enabled: searchQuery !== "",
    placeholderData: keepPreviousData, 
  });

   const movies = data?.results || [];
  const totalPages = data?.total_pages || 0;

useEffect(() => {
  // Если поиск выполнялся, загрузка завершена, а массив фильмов пустой
  if (searchQuery && !isLoading && movies.length === 0) {
    toast.error("No movies found for your request.", { id: "no-movies" });
  }
}, [searchQuery, isLoading, movies.length]);
  const handleSearch = (query: string) => {
    if (query.trim() === "") {
      toast.error("Please enter a search term.");
      return;
    }
    setSearchQuery(query);
    setPage(1); // При новом поиске сбрасываем на 1 страницу
  };

  const handlePageClick = (selectedItem: { selected: number }) => {
    setPage(selectedItem.selected + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

 

  return (
    <div className={css.container}>
      <Toaster position="top-right" reverseOrder={false} />
      
      <SearchBar onSubmit={handleSearch} />

      {isError && <ErrorMessage />}

      {movies.length > 0 && (
        <MovieGrid movies={movies} onSelect={setSelectedMovie} />
      )}

      {isLoading && <Loader />}

      {/* Рендерим пагинацию только если страниц больше 1 */}
      {totalPages > 1 && (
        <Paginate
          pageCount={totalPages}
          pageRangeDisplayed={3}
          marginPagesDisplayed={1}
          onPageChange={handlePageClick}
          forcePage={page - 1}
          containerClassName={css.pagination}
          activeClassName={css.active}
          nextLabel="next >"
          previousLabel="< previous"
        />
      )}

      {selectedMovie && (
        <MovieModal
          movie={selectedMovie}
          onClose={() => setSelectedMovie(null)}
        />
      )}
    </div>
  );
}