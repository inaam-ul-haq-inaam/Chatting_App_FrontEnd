// src/services/api.js
import axios from 'axios';
import { Task } from '../screens/chainScreen/views';
const BASE_URL = 'http://10.0.2.2:3000/api/tasks';

export const fetchTasks = async (): Promise<Task[]> => {
  try {
    const response = await axios.get<Task[]>(BASE_URL);
    return response.data;
  } catch (error) {
    console.error('Backend se data laane mein error:', error);
    return [];
  }
};

export const addTaskToServer = async (title: string): Promise<void> => {
  try {
    const response = await axios.post(BASE_URL, {
      title: title,
    });
    return response.data;
  } catch (error) {
    console.error(' error in adding task:', error);
  }
};
