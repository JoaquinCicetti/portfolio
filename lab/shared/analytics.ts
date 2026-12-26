/**
 * Umami, where every site's visits are counted (ADR-0025).
 * The tracker must share no module with the app: a shared chunk would not load from other sites.
 */
export const ANALYTICS_ORIGIN = 'https://stats.joaquincicetti.com.ar'
