import React from "react";
import { Phone, MessageSquare, MapPin, CheckCircle, Star, MoreVertical, Copy, Share2, Flag } from "lucide-react";
import { formatWhatsAppUrl, formatTelUrl, cleanPhone } from "../core/constants";

export default function ListingCard({
  listing,
  onOpenDetail,
  onShare,
  onReport,
  onShowToast
}) {
  const FALLBACK_PHOTO = "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=80";

  const photoUrl = (listing.photos && listing.photos.length > 0 && listing.photos[0])
    || (listing.listing_photos && listing.listing_photos.length > 0 && (listing.listing_photos[0].storage_path || listing.listing_photos[0]))
    || FALLBACK_PHOTO;

  const copyPhoneNumber = (e) => {
    e.stopPropagation();
    const phone = cleanPhone(listing.phone);
    navigator.clipboard.writeText(phone);
    onShowToast?.("Phone number copied to clipboard! 📋", "success");
  };

  return (
    <div className="listing-card">
      {/* Photo Header */}
      <div className="listing-photo-box" onClick={() => onOpenDetail(listing)}>
        <img
          src={photoUrl}
          alt={listing.name}
          className="listing-photo-img"
          loading="lazy"
          onError={(e) => {
            if (e.currentTarget.src !== FALLBACK_PHOTO) {
              e.currentTarget.src = FALLBACK_PHOTO;
            }
          }}
        />
        {listing.is_verified && (
          <div className="verified-badge">
            <CheckCircle size={13} fill="#ffffff" color="#059669" />
            <span>Verified</span>
          </div>
        )}

        {listing.locality && (
          <div className="category-pill-tag">
            {listing.locality}
          </div>
        )}
      </div>

      {/* Body Info */}
      <div className="listing-body">
        <div className="listing-header-row">
          <h3 className="listing-name" onClick={() => onOpenDetail(listing)}>
            {listing.name}
          </h3>
        </div>

        <div className="listing-locality">
          <MapPin size={14} color="#059669" />
          <span>{listing.locality ? `${listing.locality}, ` : ""}{listing.city_name || "Assam"}</span>
        </div>

        <p className="listing-desc">
          {listing.description || "No description provided."}
        </p>

        <div className="listing-meta-row">
          <span className="price-tag">
            {listing.price_info || "Contact for pricing"}
          </span>

          {listing.avg_rating > 0 && (
            <span className="rating-tag">
              <Star size={13} fill="#f59e0b" color="#f59e0b" />
              <span>{listing.avg_rating} ({listing.review_count})</span>
            </span>
          )}
        </div>
      </div>

      {/* Direct Contact Actions */}
      <div className="listing-actions-row">
        {(listing.is_demo || listing.phone) && <>{/* Call button */}
          <a
            href={listing.is_demo ? undefined : formatTelUrl(listing.phone)}
            role={listing.is_demo ? "button" : undefined}
            tabIndex={listing.is_demo ? 0 : undefined}
            onKeyDown={e => { if (listing.is_demo && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onShowToast?.("Sample listing. No contact number is available.", "info"); } }}
            className="btn-call"
            title={`Call ${listing.phone}`}
            onClick={(e) => {
              if (listing.is_demo) { e.preventDefault(); onShowToast?.("Sample listing. No contact number is available.", "info"); return; }
              // If on desktop where tel may not work, also copy number
              if (!/Mobi|Android/i.test(navigator.userAgent)) {
                copyPhoneNumber(e);
              }
            }}
          >
            <Phone size={15} color="#0284c7" />
            <span>Call</span>
          </a>

          {/* WhatsApp button */}
          {(listing.is_demo || listing.phone) && (
            <a
              href={listing.is_demo ? undefined : formatWhatsAppUrl(listing.whatsapp || listing.phone, listing.name)}
              role={listing.is_demo ? "button" : undefined}
              tabIndex={listing.is_demo ? 0 : undefined}
              onClick={e => { if (listing.is_demo) { e.preventDefault(); onShowToast?.("Sample listing. WhatsApp is unavailable.", "info"); } }}
              onKeyDown={e => { if (listing.is_demo && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onShowToast?.("Sample listing. WhatsApp is unavailable.", "info"); } }}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp"
              title="Chat on WhatsApp"
            >
              <MessageSquare size={15} />
              <span>WhatsApp</span>
            </a>
          )}

          {/* Copy phone button */}
          <button
            className="btn-more-options"
            onClick={e => listing.is_demo ? onShowToast?.("Sample listing. No contact number is available.", "info") : copyPhoneNumber(e)}
            title="Copy phone number"
          >
            <Copy size={16} />
          </button>

        </>}{/* Report listing */}
        <button
          className="btn-more-options"
          onClick={(e) => { e.stopPropagation(); onReport?.(listing); }}
          title="Report incorrect info"
          style={{ color: "#dc2626" }}
        >
          <Flag size={15} />
        </button>

        {/* View full details */}
        <button
          className="btn-more-options"
          onClick={() => onOpenDetail(listing)}
          title="View Details"
        >
          <MoreVertical size={16} />
        </button>
      </div>
    </div>
  );
}
