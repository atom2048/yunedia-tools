# BLOCKED items

Tools that cannot be implemented yet because of an external dependency.
Each entry records the reason and what would unblock it. Statuses live in
the tool registry; this file holds the reasons.

## market-charts (Market Reference Charts)
- Reason: showing market/index data requires a data source whose license
  permits redistribution on a public website. No such source has been
  selected or licensed.
- Unblock: the operator chooses and licenses a market data source (or
  approves a source whose terms clearly allow this use).

## live-directory (Live Stream Directory)
- Reason: a directory of live streams requires a platform API (with its
  own terms and approval) and ongoing curation; no platform has been
  chosen.
- Unblock: the operator selects a platform and approves API registration.

## trend (Trend Information)
- Reason: trend data requires a licensed or officially permitted data
  source; search/social trend APIs are restricted or paid.
- Unblock: the operator approves a specific data source and any required
  registration or payment.

## real-estate-stats (Real Estate Open Statistics)
- Reason: the official source (MLIT Real Estate Information Library,
  https://www.reinfolib.mlit.go.jp/) requires the site operator to apply
  for an API key under the operator's name, and its terms govern
  attribution and use.
- Unblock: the operator registers for the API key (or approves Muse to
  prepare the application), after which the tool can be implemented as a
  thin client-side viewer of the official data.
