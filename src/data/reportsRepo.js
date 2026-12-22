import { getSupabaseClient, isSupabaseConfigured } from "../core/supabase";
import { INITIAL_DEMO_REPORTS } from "../core/mockData";

const REPORTS_STORAGE_KEY = "xewa_reports_store";

function getLocalReports() {
  const data = localStorage.getItem(REPORTS_STORAGE_KEY);
  if (!data) {
    localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(INITIAL_DEMO_REPORTS));
    return [...INITIAL_DEMO_REPORTS];
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return [...INITIAL_DEMO_REPORTS];
  }
}

function saveLocalReports(reports) {
  localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(reports));
}

export const reportsRepo = {
  async submitReport({ listingId, listingName, userId, userName, reason, details }) {
    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      try {
        // NOTE: Do NOT chain .select().single() here!
        // Non-admin contributors have INSERT permission on reports,
        // but SELECT is restricted to admins by RLS.
        const { error } = await supabase.from("reports").insert({
          listing_id: listingId,
          user_id: userId,
          reason,
          details: details || "",
          status: "open"
        });
        if (error) {
          console.error("Supabase report insert failed:", error.message);
          return { data: null, error: error.message || "Failed to submit report" };
        }
        return {
          data: {
            listing_id: listingId,
            listing_name: listingName,
            user_id: userId,
            user_name: userName,
            reason,
            details: details || "",
            status: "open"
          },
          error: null
        };
      } catch (err) {
        console.error("Supabase report insert error:", err.message);
        return { data: null, error: err.message || "Failed to submit report" };
      }
    }

    const reports = getLocalReports();
    const newReport = {
      id: "rep-" + Date.now().toString(36),
      listing_id: listingId,
      listing_name: listingName,
      user_id: userId,
      user_name: userName || "Anonymous Contributor",
      reason,
      details: details || "",
      status: "open",
      created_at: new Date().toISOString()
    };
    reports.unshift(newReport);
    saveLocalReports(reports);
    return { data: newReport, error: null };
  },

  async getReports() {
    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase
          .from("reports")
          .select("*, listings(name, phone), profiles(full_name)")
          .order("created_at", { ascending: false });
        if (error) throw error;
        const normalized = (data || []).map(r => ({
          ...r,
          listing_name: r.listing_name || r.listings?.name || "Unknown listing",
          user_name: r.user_name || r.profiles?.full_name || "Community member"
        }));
        return { data: normalized, error: null };
      } catch (err) {
        console.warn("Supabase joined reports query failed, trying simple query:", err.message);
        try {
          const { data, error } = await supabase
            .from("reports")
            .select("*, listings(name, phone)")
            .order("created_at", { ascending: false });
          if (error) throw error;
          const normalized = (data || []).map(r => ({
            ...r,
            listing_name: r.listing_name || r.listings?.name || "Unknown listing"
          }));
          return { data: normalized, error: null };
        } catch (err2) {
          console.error("Supabase reports query failed:", err2.message);
          return { data: [], error: err2.message };
        }
      }
    }

    return { data: getLocalReports(), error: null };
  },

  async resolveReport(reportId) {
    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase
          .from("reports")
          .update({ status: "resolved" })
          .eq("id", reportId)
          .select()
          .single();
        if (error) return { data: null, error: error.message };
        return { data, error: null };
      } catch (err) {
        return { data: null, error: err.message };
      }
    }

    const reports = getLocalReports();
    const target = reports.find(r => r.id === reportId);
    if (target) {
      target.status = "resolved";
      saveLocalReports(reports);
      return { data: target, error: null };
    }
    return { data: null, error: "Report not found" };
  }
};
