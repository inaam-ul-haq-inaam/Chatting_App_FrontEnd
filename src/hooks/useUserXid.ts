import { useState, useEffect } from 'react';
import { authService } from '../services/authService';

export default function useUserXid() {
  const [userXid, setUserXid] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchXid = async () => {
      try {
        const xidStr = await authService.getUserXid();
        if (xidStr) {
          setUserXid(parseInt(xidStr, 10));
        }
      } catch (error) {
        console.error('Error fetching user xID:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchXid();
  }, []);

  return { userXid, loading };
}
