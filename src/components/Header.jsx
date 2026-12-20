import React, { useEffect, useRef, useState } from "react";
import { MapPin, Plus, User, Shield, ChevronDown, LogOut, CheckCircle2 } from "lucide-react";
import { kAppName, kAppTagline, CITIES } from "../core/constants";

export default function Header({
  selectedCity,
  onSelectCity,
  currentUser,
  pendingCount = 0,
  onOpenSuggest,
  onOpenAuth,
  onOpenProfile,
  onOpenAdmin
}) {
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
  const [districtSearch, setDistrictSearch] = useState("");
  const districtMenuRef = useRef(null);

  const [activeDistrictIndex, setActiveDistrictIndex] = useState(0);
  const optionRefs = useRef({});
  const filteredDistricts = CITIES.filter(city =>
    city.name.toLowerCase().startsWith(districtSearch.trim().toLowerCase())
  );

  const selectDistrict = city => {
    onSelectCity(city);
    setCityDropdownOpen(false);
    setDistrictSearch("");
    setActiveDistrictIndex(0);
    districtMenuRef.current?.querySelector(".city-pill")?.focus();
  };

  useEffect(() => {
    if (!cityDropdownOpen) return;
    const handleOutsideClick = event => {
      if (!districtMenuRef.current?.contains(event.target)) {
        setCityDropdownOpen(false);
        setDistrictSearch("");
        setActiveDistrictIndex(0);
      }
    };
    document.addEventListener("pointerdown", handleOutsideClick);
    return () => document.removeEventListener("pointerdown", handleOutsideClick);
  }, [cityDropdownOpen]);

  useEffect(() => {
    if (cityDropdownOpen && filteredDistricts[activeDistrictIndex]) {
      optionRefs.current[filteredDistricts[activeDistrictIndex].id]?.scrollIntoView({ block: "nearest" });
    }
  }, [cityDropdownOpen, activeDistrictIndex, districtSearch]);

  return (
    <header className="navbar">
      <div className="nav-brand" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
        <img src="/logo.svg" alt="Xewa Logo" className="brand-logo-img" />
        <div className="brand-text-block">
          <span className="brand-title">{kAppName}</span>
          <span className="brand-tagline">{kAppTagline}</span>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        {/* City Switcher */}
        <div ref={districtMenuRef} style={{ position: "relative" }} onKeyDown={event => {
          if (event.key === "Escape" && cityDropdownOpen) {
            event.preventDefault();
            setCityDropdownOpen(false);
            setDistrictSearch("");
            setActiveDistrictIndex(0);
            districtMenuRef.current?.querySelector(".city-pill")?.focus();
          }
        }}>
          <button className="city-pill" title="Switch district"
            aria-expanded={cityDropdownOpen} aria-controls="district-menu"
            onClick={() => {
              setCityDropdownOpen(open => !open);
              setDistrictSearch("");
              setActiveDistrictIndex(0);
            }}>
            <MapPin size={15} color="#34d399" />
            <span>{selectedCity.name}</span>
            <ChevronDown size={14} />
          </button>
          {cityDropdownOpen && (
            <div id="district-menu" style={{
              position: "absolute", top: "115%", left: 0, width: "min(260px, 75vw)",
              background: "#142130", border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "14px", boxShadow: "0 16px 40px rgba(0,0,0,0.35)",
              padding: "10px", zIndex: 200
            }}>
              <label htmlFor="district-search" style={{ display: "block", padding: "3px 2px 8px", fontSize: "11px", fontWeight: 700, color: "#a4b6c7", textTransform: "uppercase" }}>
                Select District
              </label>
              <input id="district-search" autoFocus type="search" placeholder="Search"
                role="combobox" aria-label="Search districts" aria-expanded="true"
                aria-controls="district-options"
                aria-activedescendant={filteredDistricts[activeDistrictIndex] ? "district-option-" + filteredDistricts[activeDistrictIndex].id : undefined}
                value={districtSearch}
                onChange={event => { setDistrictSearch(event.target.value); setActiveDistrictIndex(0); }}
                onKeyDown={event => {
                  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                    event.preventDefault();
                    if (!filteredDistricts.length) return;
                    const step = event.key === "ArrowDown" ? 1 : -1;
                    setActiveDistrictIndex(index => (index + step + filteredDistricts.length) % filteredDistricts.length);
                  } else if (event.key === "Enter" && filteredDistricts[activeDistrictIndex]) {
                    event.preventDefault();
                    selectDistrict(filteredDistricts[activeDistrictIndex]);
                  }
                }}
                style={{ width: "100%", boxSizing: "border-box", padding: "9px 10px",
                  border: "1px solid #486075", borderRadius: "8px", background: "#203247",
                  color: "#f1f5f9", fontSize: "14px", marginBottom: "8px" }}
              />
              <div id="district-options" role="listbox" aria-label="Districts"
                style={{ maxHeight: "min(50vh, 390px)", overflowY: "auto" }}>
                {filteredDistricts.length === 0 && <p role="status" style={{ padding: "8px", color: "#cbd5e1", fontSize: "13px" }}>No districts found.</p>}
                {filteredDistricts.map((city, index) => (
                  <button key={city.id} id={"district-option-" + city.id} role="option"
                    aria-selected={selectedCity.id === city.id} tabIndex={-1}
                    ref={element => { optionRefs.current[city.id] = element; }}
                    onMouseEnter={() => setActiveDistrictIndex(index)}
                    onClick={() => selectDistrict(city)}
                    style={{
                      display: "flex", alignItems: "center", justifyContent: "space-between",
                      width: "100%", padding: "8px 12px", borderRadius: "8px", fontSize: "13px", fontWeight: 600,
                      color: selectedCity.id === city.id ? "#34d399" : "#cbd5e1",
                      background: index === activeDistrictIndex ? "rgba(16,185,129,0.22)" : "transparent"
                    }}>
                    <span>{city.name}</span>
                    {selectedCity.id === city.id && <CheckCircle2 size={14} color="#34d399" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>

      <div className="nav-actions">
        {/* Suggest a listing */}
        <button className="btn-suggest-nav" onClick={onOpenSuggest}>
          <Plus size={16} strokeWidth={2.5} />
          <span className="hide-on-mobile">Suggest Listing</span>
        </button>

        {/* Admin Portal Shortcut if Admin */}
        {currentUser?.role === "admin" && (
          <button className="admin-badge-btn" onClick={onOpenAdmin} style={{ position: "relative" }}>
            <Shield size={14} />
            <span>Admin Portal</span>
            {pendingCount > 0 && (
              <span style={{
                background: "#ef4444",
                color: "#ffffff",
                borderRadius: "999px",
                padding: "1px 6px",
                fontSize: "10px",
                fontWeight: "800",
                marginLeft: "2px"
              }}>
                {pendingCount}
              </span>
            )}
          </button>
        )}

        {/* Profile / Auth Button */}
        {currentUser ? (
          <button
            onClick={onOpenProfile}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "6px 12px",
              borderRadius: "999px",
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.12)",
              fontWeight: "600",
              fontSize: "13px",
              color: "#e2e8f0"
            }}
          >
            <div
              style={{
                width: "26px",
                height: "26px",
                borderRadius: "50%",
                background: "linear-gradient(135deg, #10b981, #059669)",
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "11px",
                fontWeight: "700",
                boxShadow: "0 2px 6px rgba(16,185,129,0.3)"
              }}
            >
              {currentUser.full_name?.charAt(0).toUpperCase() || "U"}
            </div>
            <span style={{ maxWidth: "100px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "#e2e8f0" }}>
              {currentUser.full_name?.split(" ")[0]}
            </span>
          </button>
        ) : (
          <button
            onClick={onOpenAuth}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "7px 16px",
              borderRadius: "999px",
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.15)",
              fontSize: "13px",
              fontWeight: "600",
              color: "#e2e8f0"
            }}
          >
            <User size={15} color="#94a3b8" />
            <span>Log In</span>
          </button>
        )}
      </div>
    </header>
  );
}
