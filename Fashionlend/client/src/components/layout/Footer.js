import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer>
      <div className="container text-center">
        <div className="row row-cols-4">
          <div className="col">
            <p className="text-left">
              <b>Get To Know Us</b><br /><br />
              About Us<br />
              Careers<br />
              Press Releases<br />
              FashionLend Science
            </p>
          </div>
          <div className="col">
            <p className="text-left">
              <b>Connect With Us</b><br /><br />
              Facebook<br />
              Twitter<br />
              Instagram
            </p>
          </div>
          <div className="col">
            <p className="text-left">
              <b>Make Money With Us</b><br /><br />
              Sell on FashionLend<br />
              Become an Affiliate<br />
              Protect and Build Your Brand<br />
              FashionLend Pay on Merchants
            </p>
          </div>
          <div className="col">
            <p className="text-left">
              <b>Let Us Help You</b><br /><br />
              Your Account<br />
              Returns Centre<br />
              100% Purchase Protection<br />
              Help
            </p>
          </div>
        </div><br />
      </div>
      <p>&copy; 2024 Clothes Rental</p>
    </footer>
  );
};

export default Footer; 