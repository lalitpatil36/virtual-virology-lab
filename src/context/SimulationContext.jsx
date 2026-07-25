import React, { createContext, useContext, useState, useCallback } from 'react';

const SimulationContext = createContext();

export function SimulationProvider({ children }) {
  // Global Notebook state for tracking tasks across components
  const [tasks, setTasks] = useState({
    'prep_buffer': false,
    'dust_carborundum': false,
    'rub_inoculate': false,
    'autoclave_run': false,
    'plate_coated': false,
    'plate_washed': 0, // Needs to be 3 for success
    'plate_loaded': false,
    'pcr_mastermix': false,
  });

  // Inventory/Equipment state
  const [heldItem, setHeldItem] = useState(null); // e.g. 'pestle', 'pipette'
  const [pipetteVolume, setPipetteVolume] = useState(0);
  const [pipetteTip, setPipetteTip] = useState(false);
  
  // Real-time Consequences
  const [errors, setErrors] = useState([]);

  const completeTask = useCallback((taskId) => {
    setTasks(prev => ({ ...prev, [taskId]: true }));
  }, []);

  const incrementTask = useCallback((taskId) => {
    setTasks(prev => ({ ...prev, [taskId]: (prev[taskId] || 0) + 1 }));
  }, []);

  const resetTask = useCallback((taskId) => {
    setTasks(prev => ({ ...prev, [taskId]: false }));
  }, []);

  const logError = useCallback((message) => {
    setErrors(prev => [...prev, message]);
    // Optionally trigger a visual toast here
    console.error("Simulation Consequence:", message);
  }, []);

  return (
    <SimulationContext.Provider value={{
      tasks,
      completeTask,
      incrementTask,
      resetTask,
      heldItem,
      setHeldItem,
      pipetteVolume,
      setPipetteVolume,
      pipetteTip,
      setPipetteTip,
      errors,
      logError
    }}>
      {children}
    </SimulationContext.Provider>
  );
}

export function useSimulation() {
  return useContext(SimulationContext);
}
