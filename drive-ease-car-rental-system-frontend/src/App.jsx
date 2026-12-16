import React from 'react'
import { BrowserRouter, Route, Routes } from 'react-router';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';
import Layout from './components/Layout';
import LicenceCategoriesPage from './pages/LicenceCategoriesPage';
import VehiclesPage from './pages/VehiclesPage';
import CustomersPage from './pages/CustomersPage';
import ChauffeurDetailPage from './pages/ChauffeurDetailPage';
import ChauffeursPage from './pages/ChauffeursPage';
import RentalsPage from './pages/RentalsPage';
import NewRentalPage from './pages/NewRentalPage';
import RentalDetailPage from './pages/RentalDetailPage';
import RentalFormPage from './pages/RentalFormPage';
import CustomerHistoryPage from './pages/CustomerHistoryPage';

function App() {
  return (
    <BrowserRouter>
    <Routes>
      <Route path="/" element={<Layout />}>
      <Route index element={<HomePage />} />
      <Route path="/licence-categories" element={<LicenceCategoriesPage />} />
      <Route path="/vehicles" element={<VehiclesPage />} />
      <Route path="*" element={<NotFoundPage />} />
      <Route path="chauffeurs" element={<ChauffeursPage />} />
      <Route path="chauffeurs/:id" element={<ChauffeurDetailPage />} />
      <Route path="rentals" element={<RentalsPage />} />
      <Route path="rentals/new" element={<NewRentalPage />} />
      <Route path="rentals/:id" element={<RentalDetailPage />} />
      <Route path='rentals/new' element={<RentalFormPage />} />
      <Route path="customers/:licenceNumber/rental-charges" element={<CustomerHistoryPage />} />
      <Route path="/customers" element={<CustomersPage />} />
      </Route>
    </Routes>
    </BrowserRouter>
  );
}

export default App;
