import React, { Component } from 'react'
import NewsItem from './NewsItem'
import Spinner from './Spinner'
import PropTypes from 'prop-types'
import InfiniteScroll from "react-infinite-scroll-component"

export class News extends Component {
  // default props in case none are passed
  static defaultProps = {
    country: 'us',
    pageSize: 8,
    category: 'general',
  }

  // validate props types
  static propTypes = {
    country: PropTypes.string,
    pageSize: PropTypes.number,
    category: PropTypes.string,
  }

  capitalizeFirstLetter = (string) => {
    return string.charAt(0).toUpperCase() + string.slice(1);
  }

  constructor(props) {
    super(props);
    this.state = {
      articles: [],
      loading: true,
      page: 1,
      totalResults: 0
    };
    document.title = `${this.capitalizeFirstLetter(this.props.category)} - The Daily Chaos`;
  }

  // 🔥 fetch data (initial load)
  async componentDidMount() {
    this.fetchNews(1); // load page 1 by default
  }

  // 🔥 re-fetch data when category/country/pageSize changes (important for Router)
  async componentDidUpdate(prevProps) {
    if (
      prevProps.category !== this.props.category ||
      prevProps.country !== this.props.country ||
      prevProps.pageSize !== this.props.pageSize
    ) {
      this.fetchNews(1); // reset to page 1 when props change
    }
  }

  // reusable function for fetching news
  fetchNews = async (page) => {
    const { country, category, pageSize } = this.props;
    this.props.setProgress(10);
    let url = `https://newsapi.org/v2/top-headlines?country=${country}&category=${category}&apiKey=cb377c67c6954e1d914bda6ada7c3475&page=${page}&pageSize=${pageSize}`;

    this.setState({ loading: true });
    let data = await fetch(url);
    let parsedData = await data.json();
    this.setState({
      page: page,
      articles: parsedData.articles || [],
      totalResults: parsedData.totalResults || 0,
      loading: false
    });
    this.props.setProgress(100);
  }

  // handle prev page
  handlePrevClick = () => {
    this.fetchNews(this.state.page - 1);
  }

  // handle next page
  handleNextClick = () => {
    this.fetchNews(this.state.page + 1);
  }

  fetchMoreData = async () => {
  let nextPage = this.state.page + 1;   // define the next page
  this.setState({ page: nextPage });

  const { country, category, pageSize } = this.props;
  let url = `https://newsapi.org/v2/top-headlines?country=${country}&category=${category}&apiKey=cb377c67c6954e1d914bda6ada7c3475&page=${nextPage}&pageSize=${pageSize}`;

  let data = await fetch(url);
  let parsedData = await data.json();

  this.setState({
    articles: this.state.articles.concat(parsedData.articles),
    totalResults: parsedData.totalResults || 0,
    
  });
};


  render() {
    return (
      <>
        <h1 className="text-center" style={{ margin: '35px 0px' }}>
          The Daily Chaos - Top {this.capitalizeFirstLetter(this.props.category)} Headlines </h1>

        {/* show spinner while loading */}
        {this.state.loading && <Spinner />}
        <InfiniteScroll
          dataLength={this.state.articles.length}
          next={this.fetchMoreData}
          hasMore={this.state.articles.length != this.state.totalResults}
          loader={<Spinner/>}
        >
          <div className="container">
          <div className="row">
            {/* render news only when not loading */}
            {this.state.articles.map((element) => (
              <div className="col-md-4" key={element.url}>
                <NewsItem
                  title={element.title ? element.title.slice(0, 45) : ""}
                  description={element.description ? element.description.slice(0, 88) : ""}
                  imageUrl={element.urlToImage}
                  newsUrl={element.url}
                  author={element.author}
                  date={element.publishedAt}
                  source={element.source.name}
                />
              </div>
            ))}
          </div>

          </div>
        </InfiniteScroll>
        {/* Pagination buttons */}
      </>
    )
  }
}

export default News
