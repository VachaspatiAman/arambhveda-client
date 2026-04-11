import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { colleges as mockColleges } from "@/data/colleges";

export interface DbCollege {
  id: number;
  code: string | null;
  name: string;
  address: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  category: string | null;
  type: string | null;
  established: number | null;
  approvals: string[] | null;
  campus_area: number | null;
  courses: string[] | null;
  avg_fees: number | null;
  admission_exams: string[] | null;
  highest_package: number | null;
  avg_package: number | null;
  top_recruiters: string[] | null;
  infrastructure: string[] | null;
  rating: number | null;
  image_url: string | null;
  description: string | null;
}

// Convert mock data to DbCollege format
const getMockData = (): DbCollege[] => {
  return mockColleges.map(c => ({
    id: c.id,
    code: null,
    name: c.name,
    address: null,
    city: c.city,
    state: c.state,
    pincode: null,
    category: null, // mock data lacks category map explicitly
    type: c.type,
    established: c.established,
    approvals: c.approvals,
    campus_area: c.campusArea,
    courses: c.courses,
    avg_fees: c.avgFees,
    admission_exams: c.admissionExams,
    highest_package: c.highestPackage,
    avg_package: c.avgPackage,
    top_recruiters: c.topRecruiters,
    infrastructure: c.infrastructure,
    rating: c.rating,
    image_url: c.image || null,
    description: c.description || null
  }));
};

export function useColleges(options?: {
  search?: string;
  state?: string;
  city?: string;
  category?: string;
  type?: string;
  sortBy?: string;
  limit?: number;
  offset?: number;
}) {
  return useQuery({
    queryKey: ["colleges", options],
    queryFn: async () => {
      // Use local mock data for currently disconnected DB
      let filtered = getMockData();

      if (options?.search) {
        const s = options.search.toLowerCase();
        filtered = filtered.filter(c => 
          c.name.toLowerCase().includes(s) || 
          (c.city && c.city.toLowerCase().includes(s)) || 
          (c.state && c.state.toLowerCase().includes(s))
        );
      }

      if (options?.state) {
        filtered = filtered.filter(c => c.state === options.state);
      }

      if (options?.city) {
        filtered = filtered.filter(c => c.city === options.city);
      }

      if (options?.category) {
        // Simple case: Since mock doesn't have standard category, you can filter by matching courses.
        const cat = options.category.toLowerCase();
        filtered = filtered.filter(c => c.courses?.some(course => course.toLowerCase().includes(cat)));
      }

      if (options?.type) {
        filtered = filtered.filter(c => c.type === options.type);
      }

      // Sorting
      filtered.sort((a, b) => {
        switch (options?.sortBy) {
          case "rating":
            return (b.rating || 0) - (a.rating || 0);
          case "fees-low":
            return (a.avg_fees || 0) - (b.avg_fees || 0);
          case "fees-high":
            return (b.avg_fees || 0) - (a.avg_fees || 0);
          case "package":
            return (b.avg_package || 0) - (a.avg_package || 0);
          case "name":
            return a.name.localeCompare(b.name);
          default:
            return (b.rating || 0) - (a.rating || 0);
        }
      });

      const total = filtered.length;
      
      const limit = options?.limit || 50;
      const offset = options?.offset || 0;
      const paginated = filtered.slice(offset, offset + limit);

      return { colleges: paginated, total };
    },
  });
}

export function useCollege(id: number) {
  return useQuery({
    queryKey: ["college", id],
    queryFn: async () => {
      const all = getMockData();
      const college = all.find(c => c.id === id);
      return college || null;
    },
    enabled: !!id,
  });
}

export function useTopColleges(limit = 6) {
  return useQuery({
    queryKey: ["top-colleges", limit],
    queryFn: async () => {
      let all = getMockData();
      all.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      return all.slice(0, limit);
    },
  });
}

export function useCollegeCount() {
  return useQuery({
    queryKey: ["college-count"],
    queryFn: async () => {
      return getMockData().length;
    },
  });
}

