import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Order } from '../types';
import L from 'leaflet';

const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

interface MapProps {
  orders: Order[];
}

export const MapComponent: React.FC<MapProps> = ({ orders }) => {
  const activeOrders = orders.filter(o => o.driverPosition && o.status !== 'delivered' && o.status !== 'completed');

  return (
    <MapContainer center={[51.505, -0.09]} zoom={13} style={{ height: '100%', width: '100%', borderRadius: '2rem' }}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {activeOrders.map(order => (
        <Marker key={order.id} position={[order.driverPosition!.lat, order.driverPosition!.lng]}>
          <Popup>
            Driver: {order.driverName}<br />Order: #{order.id.slice(-6)}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};
