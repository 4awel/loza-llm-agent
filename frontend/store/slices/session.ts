import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { Profile } from '@/models/support';
export const session = createSlice({
  name: 'session',
  initialState: { user: null as Profile | null },
  reducers: {
    setUser(state, action: PayloadAction<Profile | null>) {
      state.user = action.payload;
    },
  },
});
export const { setUser } = session.actions;
