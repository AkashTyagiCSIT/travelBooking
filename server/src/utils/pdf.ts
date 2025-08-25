import PDFDocument from 'pdfkit';
import { IBooking } from '../models/Booking';
import { IPackage } from '../models/Package';
import { IUser } from '../models/User';
import env from '../config/env';

export interface InvoiceData {
  booking: IBooking;
  package: IPackage;
  user: IUser;
}

export const generateInvoicePDF = (data: InvoiceData): PDFDocument => {
  const { booking, package: pkg, user } = data;
  const doc = new PDFDocument({ size: 'A4', margin: 50 });

  // Header
  doc.fontSize(24).text(env.INVOICE_ISSUER, { align: 'center' });
  doc.moveDown();
  doc.fontSize(16).text('INVOICE', { align: 'center' });
  doc.moveDown(2);

  // Invoice details
  doc.fontSize(12);
  doc.text(`Invoice Date: ${new Date().toLocaleDateString()}`);
  doc.text(`Invoice #: ${booking._id.toString().slice(-8).toUpperCase()}`);
  doc.moveDown();

  // Customer information
  doc.fontSize(14).text('Customer Information', { underline: true });
  doc.fontSize(12);
  doc.text(`Name: ${user.name}`);
  doc.text(`Email: ${user.email}`);
  doc.moveDown();

  // Package details
  doc.fontSize(14).text('Package Details', { underline: true });
  doc.fontSize(12);
  doc.text(`Package: ${pkg.title}`);
  doc.text(`Destinations: ${pkg.destinations.join(', ')}`);
  doc.text(`Duration: ${pkg.durationDays} days`);
  doc.text(`Start Date: ${booking.startDate.toLocaleDateString()}`);
  doc.text(`Travelers: ${booking.travelers}`);
  doc.text(`Transport: ${booking.transport}`);
  doc.text(`Guide: ${booking.guide ? 'Yes' : 'No'}`);
  doc.moveDown();

  // Price breakdown
  doc.fontSize(14).text('Price Breakdown', { underline: true });
  doc.fontSize(12);
  doc.text(`Base Price: ₹${booking.priceBreakdown.base.toLocaleString()}`);
  doc.text(`Transport Cost: ₹${booking.priceBreakdown.transport.toLocaleString()}`);
  doc.text(`Guide Fee: ₹${booking.priceBreakdown.guide.toLocaleString()}`);
  doc.moveDown();
  
  // Total
  doc.fontSize(16).text(`Total Amount: ₹${booking.priceBreakdown.total.toLocaleString()}`, { underline: true });
  doc.moveDown(2);

  // Status badge
  const statusColor = booking.paymentStatus === 'paid' ? 'green' : 'red';
  const statusText = booking.paymentStatus === 'paid' ? 'PAID' : 'UNPAID';
  
  doc.rect(400, doc.y - 20, 80, 30).stroke();
  doc.fontSize(12).fillColor(statusColor).text(statusText, 410, doc.y - 15);
  doc.fillColor('black');

  // Footer
  doc.moveDown(3);
  doc.fontSize(10).text('Thank you for choosing our travel services!', { align: 'center' });
  doc.text('For any queries, please contact our customer support.', { align: 'center' });

  return doc;
};
