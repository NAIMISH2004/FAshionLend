import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  const states = [
    { name: 'Andhra Pradesh', image: '/images/andhra.webp' },
    { name: 'Arunachal Pradesh', image: '/images/arunachal.webp' },
    { name: 'Assam', image: '/images/assam.webp' },
    { name: 'Bihar', image: '/images/bihar.webp' },
    { name: 'Chhattisgarh', image: '/images/chhattisgarh.webp' },
    { name: 'Goa', image: '/images/goa.webp' },
    { name: 'Gujarat', image: '/images/gujarat.webp' },
    { name: 'Haryana', image: '/images/haryana.webp' },
    { name: 'Himachal Pradesh', image: '/images/hp.webp' },
    { name: 'Jharkhand', image: '/images/jharkhand.webp' },
    { name: 'Karnataka', image: '/images/karanataka.webp' },
    { name: 'Kerala', image: '/images/kerela.webp' },
    { name: 'Madhya Pradesh', image: '/images/madhyapradesh.webp' },
    { name: 'Maharashtra', image: '/images/maharastra.webp' },
    { name: 'Manipur', image: '/images/manipur.webp' },
    { name: 'Meghalaya', image: '/images/meghalaya.webp' },
    { name: 'Mizoram', image: '/images/mizoram.webp' },
    { name: 'Nagaland', image: '/images/nagaland.webp' },
    { name: 'Odisha', image: '/images/oddisha.webp' },
    { name: 'Punjab', image: '/images/punjab.webp' },
    { name: 'Rajasthan', image: '/images/rajasthan.webp' },
    { name: 'Sikkim', image: '/images/sikkim.webp' },
    { name: 'Tamil Nadu', image: '/images/tamilnadu.webp' },
    { name: 'Telangana', image: '/images/telangana.webp' },
    { name: 'Tripura', image: '/images/tripura.webp' },
    { name: 'Uttar Pradesh', image: '/images/up.webp' },
    { name: 'Uttarakhand', image: '/images/uttrakhnad.webp' },
    { name: 'West Bengal', image: '/images/bengal.webp' },
    { name: 'Delhi', image: '/images/delhi.webp' },
    { name: 'Jammu & Kashmir', image: '/images/j and k.webp' }
  ];

  return (
    <div>
      {/* Carousel */}
      <div id="carouselExample" className="carousel slide" data-bs-ride="carousel">
        <div className="carousel-inner">
          <div className="carousel-item active">
            <img 
              src="https://rentitbae.s3.ap-southeast-1.amazonaws.com/Rental+process.png+910x400.png" 
              className="d-block w-100" 
              alt="Rental Process"
            />
          </div>
          <div className="carousel-item">
            <img 
              src="https://rentitbae.s3.ap-southeast-1.amazonaws.com/Emergency+910x400.jpg" 
              className="d-block w-100" 
              alt="Emergency"
            />
          </div>
        </div>
        <button className="carousel-control-prev" type="button" data-bs-target="#carouselExample" data-bs-slide="prev">
          <span className="carousel-control-prev-icon" aria-hidden="true"></span>
          <span className="visually-hidden">Previous</span>
        </button>
        <button className="carousel-control-next" type="button" data-bs-target="#carouselExample" data-bs-slide="next">
          <span className="carousel-control-next-icon" aria-hidden="true"></span>
          <span className="visually-hidden">Next</span>
        </button>
      </div>

      {/* Traditional Threads */}
      <div className="container-fluid px-0">
        <h1 className="hello text-center mt-4 mb-4 text-white bg-black py-3">Traditional Threads</h1>
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-12">
              <div className="sc">
                <div className="row justify-content-center g-3">
                  {states.map((state, index) => (
                    <div key={index} className="col-auto">
                      <Link to={`/products/state/${encodeURIComponent(state.name)}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                        <div className="text-center">
                          <img className="img1" src={state.image} alt={state.name} />
                          <h5 className="head1 mt-2">{state.name}</h5>
                        </div>
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Men's Collection */}
      <div className="container-fluid px-0">
        <h3 className="hello text-center pt-3 pb-3 mt-5 mb-4 text-white bg-black">MEN'S COLLECTION</h3>
      </div>
      <div className="container">
        <div className="row justify-content-center g-4">
          <div className="col-lg-4 col-md-6 col-sm-12">
            <Link to="/products/category/sherwani" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="card h-100 shadow-sm">
                <img 
                  src="https://rentitbae.s3.ap-southeast-1.amazonaws.com/Sherwani.JPG+455x400.jpg" 
                  className="card-img-top" 
                  alt="Sherwani"
                  style={{ height: '300px', objectFit: 'cover' }}
                />
              </div>
            </Link>
          </div>
          <div className="col-lg-4 col-md-6 col-sm-12">
            <Link to="/products/category/indo-western" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="card h-100 shadow-sm">
                <img 
                  src="https://rentitbae.s3.ap-southeast-1.amazonaws.com/Indo+western+option+2+455x400.PNG" 
                  className="card-img-top" 
                  alt="Indo Western"
                  style={{ height: '300px', objectFit: 'cover' }}
                />
              </div>
            </Link>
          </div>
          <div className="col-lg-4 col-md-6 col-sm-12">
            <Link to="/products/category/tuxedo" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="card h-100 shadow-sm">
                <img 
                  src="https://rentitbae.s3.ap-southeast-1.amazonaws.com/Tuxe+455x400.PNG+option+2.png" 
                  className="card-img-top" 
                  alt="Tuxedo"
                  style={{ height: '300px', objectFit: 'cover' }}
                />
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* More From Men's Collection */}
      <div className="container mt-5">
        <h3 className="hello text-center mb-4 fw-bold">More From Men's Collection</h3>
        <div className="row justify-content-center g-3">
          <div className="col-lg-2 col-md-3 col-sm-4 col-6">
            <Link to="/products/category/shirts" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="text-center other p-3 border rounded">Shirts</div>
            </Link>
          </div>
          <div className="col-lg-2 col-md-3 col-sm-4 col-6">
            <Link to="/products/category/blazers" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="text-center other p-3 border rounded">Blazers</div>
            </Link>
          </div>
          <div className="col-lg-2 col-md-3 col-sm-4 col-6">
            <Link to="/products/category/jackets" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="text-center other p-3 border rounded">Jackets</div>
            </Link>
          </div>
          <div className="col-lg-2 col-md-3 col-sm-4 col-6">
            <Link to="/products/category/coats" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="text-center other p-3 border rounded">Coats</div>
            </Link>
          </div>
          <div className="col-lg-2 col-md-3 col-sm-4 col-6">
            <Link to="/products/category/pants" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="text-center other p-3 border rounded">Pants</div>
            </Link>
          </div>
          <div className="col-lg-2 col-md-3 col-sm-4 col-6">
            <Link to="/products/category/sweaters" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="text-center other p-3 border rounded">Sweaters</div>
            </Link>
          </div>
        </div>
      </div>

      {/* Women's Collection */}
      <div className="container-fluid px-0">
        <h3 className="hello text-center pt-3 pb-3 mt-5 mb-4 text-white bg-black">WOMEN'S COLLECTION</h3>
      </div>
      <div className="container">
        <div className="row justify-content-center g-4">
          <div className="col-lg-4 col-md-6 col-sm-12">
            <Link to="/products/category/lehenga" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="card h-100 shadow-sm">
                <img 
                  src="https://rentitbae.s3.ap-southeast-1.amazonaws.com/Lehengas+455x400.JPG" 
                  className="card-img-top" 
                  alt="Lehengas"
                  style={{ height: '300px', objectFit: 'cover' }}
                />
              </div>
            </Link>
          </div>
          <div className="col-lg-4 col-md-6 col-sm-12">
            <Link to="/products/category/anarkali" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="card h-100 shadow-sm">
                <img 
                  src="https://rentitbae.s3.ap-southeast-1.amazonaws.com/Anarkalis+455x400.jpg" 
                  className="card-img-top" 
                  alt="Anarkalis"
                  style={{ height: '300px', objectFit: 'cover' }}
                />
              </div>
            </Link>
          </div>
          <div className="col-lg-4 col-md-6 col-sm-12">
            <Link to="/products/category/gown" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="card h-100 shadow-sm">
                <img 
                  src="https://rentitbae.s3.ap-southeast-1.amazonaws.com/Gown+455x400.JPG" 
                  className="card-img-top" 
                  alt="Gowns"
                  style={{ height: '300px', objectFit: 'cover' }}
                />
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* More From Women's Collection */}
      <div className="container mt-5">
        <h3 className="hello text-center mb-4 fw-bold">More From Women's Collection</h3>
        <div className="row justify-content-center g-3">
          <div className="col-lg-2 col-md-3 col-sm-4 col-6">
            <Link to="/products/category/weightless-lehengas" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="text-center other p-3 border rounded">Weightless Lehengas</div>
            </Link>
          </div>
          <div className="col-lg-2 col-md-3 col-sm-4 col-6">
            <Link to="/products/category/gown" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="text-center other p-3 border rounded">Gowns</div>
            </Link>
          </div>
          <div className="col-lg-2 col-md-3 col-sm-4 col-6">
            <Link to="/products/category/kitty-special" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="text-center other p-3 border rounded">Kitty Special</div>
            </Link>
          </div>
          <div className="col-lg-2 col-md-3 col-sm-4 col-6">
            <Link to="/products/category/festive-special" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="text-center other p-3 border rounded">Festive special</div>
            </Link>
          </div>
          <div className="col-lg-2 col-md-3 col-sm-4 col-6">
            <Link to="/products/category/kurtis" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="text-center other p-3 border rounded">Kurtis</div>
            </Link>
          </div>
          <div className="col-lg-2 col-md-3 col-sm-4 col-6">
            <Link to="/products/category/haldi-special" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="text-center other p-3 border rounded">Haldi Special</div>
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Banner */}
      <div className="container-fluid px-0 mt-5">
        <div className="carousel-inner">
          <div className="carousel-item active">
            <img 
              src="https://img.faballey.com/images/banner/33747e66-1164-4a35-b50c-902067329a69.jpg" 
              className="d-block w-100" 
              alt="Banner"
            />
          </div>
        </div>
      </div>

      {/* Additional Information */}
      <div className="additional-info mt-4 text-center">
        <p className="mb-0">Pan India Delivery | COD (Partial Advance) | Free Trial | Easy Returns | We Ship Both Ways | Quality Check & Hygiene</p>
      </div>
    </div>
  );
};

export default Home; 