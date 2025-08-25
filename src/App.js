import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [events, setEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');

  // Funkcja indeksowania treści ze strony
  const indexContent = (html) => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const indexedData = {};

    const eventsFromPage = Array.from(doc.getElementsByClassName('event') || []);
    eventsFromPage.forEach((event, index) => {
      const title = event.getElementsByTagName('h2')[0]?.textContent || `Wydarzenie ${index + 1}`;
      const date = event.getElementsByTagName('p')[0]?.textContent.replace('Data: ', '') || 'Brak daty';
      const location = event.getElementsByTagName('p')[1]?.textContent.replace('Miejsce: ', '') || 'Brak miejsca';
      indexedData[title] = { date, location };
    });

    return indexedData;
  };

  // Parsowanie indeksowanych danych do tablicy wydarzeń
  const parseEventsFromIndexedData = (indexedData) => {
    return Object.entries(indexedData).map(([title, details]) => ({
      title,
      date: details.date,
      location: details.location,
    }));
  };

  // Filtrowanie wydarzeń po słowach kluczowych
  const filterEvents = (events, searchTerm) => {
    if (!searchTerm) return events;
    const lowerCaseSearch = searchTerm.toLowerCase();
    return events.filter(event =>
      event.title.toLowerCase().includes(lowerCaseSearch) ||
      event.date.toLowerCase().includes(lowerCaseSearch) ||
      event.location.toLowerCase().includes(lowerCaseSearch)
    );
  };

  // Pobieranie i przetwarzanie danych
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Symulacja fetch 
        const response = await fetch('https://drhosting.pl/plock4/');
        if (!response.ok) throw new Error('Strona jest niedostępna.');
        const html = await response.text();
        const indexedData = indexContent(html);
        const parsedEvents = parseEventsFromIndexedData(indexedData);
        setEvents(parsedEvents);
      } catch (error) {
        setError(`Błąd: ${error.message} Używam danych testowych.`);
        // Dane testowe w przypadku błędu
        const mockHtml = `
          <div class="event"><h2>Festiwal</h2><p>Data: 2025-08-09</p><p>Miejsce: Park Miejski</p></div>
          <div class="event"><h2>Kurs Językowy</h2><p>Data: 2025-08-09</p><p>Miejsce: Dom Kultury</p></div>
        `;
        const indexedData = indexContent(mockHtml);
        setEvents(parseEventsFromIndexedData(indexedData));
      }
    };

    fetchData();
  }, []);

  // Filtrowanie na podstawie wyszukiwania (dodatkowa funkcja)
  const filteredEvents = filterEvents(events, searchTerm);

  return (
    <div className="App">
      <h1 style={{ color: '#ff6200' }}>Wydarzenia w Płocku</h1>
      <input
        type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Wyszukaj wydarzenie..."
        style={{
          width: '80%',
          padding: '10px',
          marginBottom: '20px',
          border: '1px solid #ddd',
          borderRadius: '5px',
        }}
      />
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {filteredEvents.length > 0 ? (
          filteredEvents.map((event, index) => (
            <li
              key={index}
              style={{
                border: '1px solid #ddd',
                padding: '10px',
                marginBottom: '10px',
                backgroundColor: '#f9f9f9',
              }}
            >
              <strong>{event.title}</strong><br />
              Data: {event.date}<br />
              Miejsce: {event.location}
            </li>
          ))
        ) : (
          <p>Nie znaleziono wydarzeń.</p>
        )}
      </ul>
    </div>
  );
}

export default App;