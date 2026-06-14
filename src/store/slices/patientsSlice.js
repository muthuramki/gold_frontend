export const patientsInitialState = {
  list: [],
  loading: false,
  error: null,
}

export function patientsReducer(state = patientsInitialState, action) {
  switch (action.type) {
    case 'patients/loadStart':
      return { ...state, loading: true, error: null }
    case 'patients/loadSuccess':
      return { ...state, loading: false, list: action.payload }
    case 'patients/loadError':
      return { ...state, loading: false, error: action.payload }
    default:
      return state
  }
}
