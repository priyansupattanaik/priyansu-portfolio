# Automatic atmosphere

The hero chooses its season, occasion, weather and time of day automatically. There are no visitor controls or URL overrides. SVG scenery is drawn locally. Pointer movement can shift the scene and interact with snow and lighting. Reduced-motion preferences disable animated effects.

## Check the calendar

From the project directory run:

    npm run check:atmosphere -- 2027 IN north
    npm run check:atmosphere -- 2027 AU south
    npm run check:atmosphere -- 2027 US north

The output lists season transitions, every occasion's active dates, country exclusions, and overlaps. The first occasion in an overlap is the one shown. Main celebration dates take priority over extended windows. Change the year, two-letter country code and hemisphere to inspect other cases. This command does not change the visitor's clock or site.

The check runs the production calendar functions and smoke assertions for season boundaries, Easter, Holi and overlap priority. Compare each listed festival against the relevant local calendar. The [India holiday calendar](https://www.timeanddate.com/holidays/india/2027) and [Holi](https://www.timeanddate.com/holidays/india/holi) and [Diwali](https://www.timeanddate.com/holidays/india/diwali) date tables provide examples. Other countries and religious communities may observe different dates.

Season boundaries use meteorological seasons, starting March, June, September and December in the northern hemisphere and the opposite seasons in the southern hemisphere. Local climate can differ. The deployment obtains country and hemisphere from Vercel geo headers and weather/sunrise/sunset from Open-Meteo. Without geo headers it defaults to the northern hemisphere with no country and uses local clock fallbacks. Country-restricted occasions are excluded when the country is unknown.

Calendar definitions are in [occasion-data.ts](../src/lib/occasion-data.ts). Some dates are fixed or calculated annually. Many lunar and regional dates are explicit for 2026–2028, with some having shorter coverage. The audit reports missing dates for later years. Lunar dates can vary with local observation and need periodic review.

## Visual checker

Run \`npm run dev\` and open \`http://localhost:3000/atmosphere-lab\` (use the port printed by Next.js). This development-only page previews every occasion and lets you inspect date, hemisphere, time and weather combinations. It does not alter the public hero. The route returns 404 in production.
