// src/screens/ChainScreen/components/TaskInput.js
import React from 'react';
import { View, TextInput, TouchableOpacity, Text } from 'react-native';
import { styles } from '../style';

interface inputsProps {
  inputText: string;
  setInputText: (text: string) => void;
  onAdd: () => void;
}

const TaskInput = ({ inputText, setInputText, onAdd }: inputsProps) => {
  return (
    <View style={styles.inputContainer}>
      <TextInput
        style={styles.input}
        placeholder=""
        placeholderTextColor={styles.taskText.color}
        value={inputText}
        onChangeText={setInputText}
      />
      <TouchableOpacity style={styles.button} onPress={onAdd}>
        <Text style={styles.buttonText}>Add</Text>
      </TouchableOpacity>
    </View>
  );
};

export default TaskInput;
