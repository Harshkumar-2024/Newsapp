import React, { useEffect, useState } from 'react';
import NewsItem from './NewsItem';
import Spinner from './Spinner';
import PropTypes from 'prop-types';
import InfiniteScroll from "react-infinite-scroll-component";

const News = ({ country, category, pageSize, setProgress }) => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);

  const capitalizeFirstLetter = (string) => {
    return string.charAt(0).toUpperCase() + string.slice(1);
  }

  // Fetch news function
  // Fetch news function
const fetchNews = async (pageNum = 1, reset = false, showProgress = true) => {
  if (showProgress) setProgress(10);
  setLoading(true);

  const url = `https://newsapi.org/v2/top-headlines?country=${country}&category=${category}&apiKey=cb377c67c6954e1d914bda6ada7c3475&page=${pageNum}&pageSize=${pageSize}`;

  try {
    const response = await fetch(url);
    const data = await response.json();
    if (showProgress) setProgress(70);

    if (reset || pageNum === 1) {
      setArticles(data.articles || []);
    } else {
      setArticles(prevArticles => [...prevArticles, ...(data.articles || [])]);
    }

    setPage(pageNum);
    setTotalResults(data.totalResults || 0);
    setLoading(false);
    if (showProgress) setProgress(100);
  } catch (error) {
    console.error('Error fetching news:', error);
    setLoading(false);
    if (showProgress) setProgress(100);
  }
};

  // Initial load & refetch on category/country/pageSize change
  useEffect(() => {
    document.title =`${capitalizeFirstLetter(category)} - The Daily Chaos`
    setArticles([]);
    setPage(1);
    setTotalResults(0);
    fetchNews(1, true, true); // show progress bar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, country, pageSize]); //Here this above line disable warning in console

  // Fetch more data for infinite scroll
  const fetchMoreData = async () => {
  await fetchNews(page + 1, false, false); // no progress bar
};


  return (
    <>
      <h1 className="text-center" style={{ margin: '35px 0px',marginTop:'90px'}}>
        The Daily Chaos - Top {capitalizeFirstLetter(category)} Headlines
      </h1>

      {loading && articles.length === 0 && <Spinner />}

      <InfiniteScroll
        dataLength={articles.length}
        next={fetchMoreData}
        hasMore={articles.length < totalResults}
        loader={<Spinner />}
      >
        <div className="container">
          <div className="row">
            {articles.map((element, index) => (
              <div className="col-md-4" key={`${element.url}-${index}`}>
                <NewsItem
                  title={element.title ? element.title.slice(0, 45) : ""}
                  description={element.description ? element.description.slice(0, 88) : ""}
                  imageUrl={element.urlToImage}
                  newsUrl={element.url}
                  author={element.author}
                  date={element.publishedAt}
                  source={element.source?.name || "Unknown"}
                />
              </div>
            ))}
          </div>
        </div>
      </InfiniteScroll>
    </>
  );
};

// Default props
News.defaultProps = {
  country: 'us',
  pageSize: 8,
  category: 'general',
};

// PropTypes validation
News.propTypes = {
  country: PropTypes.string,
  pageSize: PropTypes.number,
  category: PropTypes.string,
  setProgress: PropTypes.func.isRequired,
};

export default News;
