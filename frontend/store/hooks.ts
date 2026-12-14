import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import { session } from '@/store/slices/session';
export const createStore = () =>
  configureStore({ reducer: { session: session.reducer } });
type Store = ReturnType<typeof createStore>;
export const useAppDispatch = useDispatch.withTypes<Store['dispatch']>();
export const useAppSelector =
  useSelector.withTypes<ReturnType<Store['getState']>>();
