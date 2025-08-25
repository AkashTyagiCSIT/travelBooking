import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, Star, ArrowRight } from 'lucide-react';
import api from '../lib/axios';
import { Package } from '../types';

const Home = () => {
  const { data: packagesData } = useQuery({
    queryKey: ['packages', 'featured'],
    queryFn: async () => {
      const response = await api.get('/api/packages?limit=6');
      return response.data;
    },
  });

  const packages = packagesData?.packages || [];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Discover Incredible India
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-primary-100">
              From the snow-capped Himalayas to the pristine beaches of Goa, 
              experience the magic of diverse cultures and breathtaking landscapes
            </p>
            <Link
              to="/packages"
              className="inline-flex items-center px-8 py-4 bg-white text-primary-600 font-semibold rounded-lg text-lg hover:bg-gray-100 transition-colors"
            >
              Explore Packages
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Packages */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Featured Travel Packages
            </h2>
            <p className="text-lg text-gray-600">
              Handpicked destinations that showcase the best of India
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {packages.map((pkg: Package) => (
              <div key={pkg._id} className="card hover:shadow-lg transition-shadow">
                <div className="relative">
                  <img
                    src={pkg.images[0]}
                    alt={pkg.title}
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute top-4 right-4 bg-primary-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                    ₹{pkg.basePrice.toLocaleString()}
                  </div>
                </div>
                
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {pkg.title}
                  </h3>
                  
                  <div className="flex items-center text-gray-600 mb-3">
                    <MapPin className="h-4 w-4 mr-1" />
                    <span className="text-sm">
                      {pkg.destinations.join(', ')}
                    </span>
                  </div>
                  
                  <div className="flex items-center text-gray-600 mb-4">
                    <Calendar className="h-4 w-4 mr-1" />
                    <span className="text-sm">{pkg.durationDays} days</span>
                  </div>
                  
                  <p className="text-gray-600 mb-4 line-clamp-2">
                    {pkg.description}
                  </p>
                  
                  <Link
                    to={`/packages/${pkg._id}`}
                    className="inline-flex items-center text-primary-600 hover:text-primary-700 font-medium transition-colors"
                  >
                    View Details
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link
              to="/packages"
              className="inline-flex items-center px-6 py-3 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors"
            >
              View All Packages
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why Choose Travel India?
            </h2>
            <p className="text-lg text-gray-600">
              We make your travel dreams come true with exceptional service
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPin className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Curated Experiences
              </h3>
              <p className="text-gray-600">
                Handpicked destinations and experiences that showcase the authentic beauty of India
              </p>
            </div>

            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Premium Service
              </h3>
              <p className="text-gray-600">
                From luxury hotels to expert guides, we ensure your comfort and satisfaction
              </p>
            </div>

            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Flexible Planning
              </h3>
              <p className="text-gray-600">
                Customize your itinerary with various transport options and accommodation choices
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
