// IPC channel names shared between main and renderer
export const IPC = {
  // Profile
  PROFILE_GET: 'profile:get',
  PROFILE_UPDATE: 'profile:update',

  // Foods
  FOOD_SEARCH: 'food:search',
  FOOD_FAVORITES: 'food:favorites',
  FOOD_RECENT: 'food:recent',
  FOOD_CREATE: 'food:create',
  FOOD_UPDATE: 'food:update',
  FOOD_TOGGLE_FAV: 'food:toggleFavorite',
  FOOD_DELETE: 'food:delete',

  // Food Log
  FOOD_LOG_GET: 'foodLog:getByDate',
  FOOD_LOG_ADD: 'foodLog:add',
  FOOD_LOG_UPDATE: 'foodLog:update',
  FOOD_LOG_DELETE: 'foodLog:delete',
  FOOD_LOG_TOTALS: 'foodLog:totals',
  FOOD_LOG_ALL: 'foodLog:all',

  // Weight
  WEIGHT_GET: 'weight:get',
  WEIGHT_RANGE: 'weight:range',
  WEIGHT_LATEST: 'weight:latest',
  WEIGHT_ADD: 'weight:add',
  WEIGHT_DELETE: 'weight:delete',

  // Exercise
  EXERCISE_GET: 'exercise:getByDate',
  EXERCISE_RANGE: 'exercise:range',
  EXERCISE_ADD: 'exercise:add',
  EXERCISE_DELETE: 'exercise:delete',

  // Goals
  GOALS_GET_ALL: 'goals:getAll',
  GOALS_GET: 'goals:get',
  GOALS_SET: 'goals:set',
  GOALS_DELETE: 'goals:delete',

  // Daily Summary
  SUMMARY_GET: 'summary:get',
  SUMMARY_RANGE: 'summary:range',

  // Food API (USDA)
  FOOD_API_SEARCH: 'foodApi:search',
} as const;
