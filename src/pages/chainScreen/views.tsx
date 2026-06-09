// src/screens/ChainScreen/views.js
import React, { useState, useEffect } from 'react';
import { View, Text, FlatList } from 'react-native';
import { fetchTasks, addTaskToServer } from '../../services/api';
import { io, Socket } from 'socket.io-client';
import { styles } from './style';

import TaskInput from './components/TaskInput';
import TaskItem from './components/TaskItem';

const socket: Socket = io('http://10.0.2.2:3000');

export interface Task {
  id: number;
  title: string;
}

const ChainScreen = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [inputText, setInputText] = useState<string>('');

  useEffect(() => {
    loadDataFromBackend();

    socket.on('newTaskAdded', (newTask: Task) => {
      setTasks(prevTasks => {
        const isDuplicate = prevTasks.some(task => task.id === newTask.id);
        if (isDuplicate) return prevTasks;

        return [newTask, ...prevTasks];
      });
    });
    return () => {
      socket.off('newTaskAdded');
    };
  }, []);

  const loadDataFromBackend = async () => {
    const data: Task[] = await fetchTasks();
    setTasks(data);
  };

  const handleAddTask = async () => {
    if (inputText.trim() === '') return;
    await addTaskToServer(inputText);
    setInputText('');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Chain App</Text>

      <TaskInput
        inputText={inputText}
        setInputText={setInputText}
        onAdd={handleAddTask}
      />

      <FlatList
        data={tasks}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => <TaskItem title={item.title} />}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

export default ChainScreen;
