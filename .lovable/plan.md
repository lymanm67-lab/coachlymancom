## Rename Sidebar Label

The user wants the global admin sidebar item "AI Workers" renamed to "Clarity Suite (Client Tools)" to disambiguate it from the new ERP "AI Command Center" operations hub.

### Changes
- `src/pages/AdminDashboard.tsx` line 297: sidebar label "AI Workers" → "Clarity Suite (Client Tools)"
- `src/pages/AdminDashboard.tsx` line 469: sidebar label "AI Workers" → "Clarity Suite (Client Tools)"

The ERP sidebar already reads "AI Command Center" from the earlier sync. After this change, both surfaces are clearly distinguished: "Clarity Suite (Client Tools)" (client-facing coaching tools) vs "AI Command Center" (internal admin operations).