// src/screens/ChainScreen/components/TaskItem.js
import React from 'react';
import { View, Text } from 'react-native';
import { styles } from '../style';

interface titleProp {
  title: String;
}

const TaskItem = ({ title }: titleProp) => {
  return (
    <View style={styles.taskCard}>
      <Text style={styles.taskText}>{title}</Text>
    </View>
  );
};

export default TaskItem;
