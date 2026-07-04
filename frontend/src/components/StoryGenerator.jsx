import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import ThemeInput from "./ThemeInput.jsx";
import LoadingStatus from "./LoadingStatus";

const API_BASE_URL = "/api";

function StoryGenerator() {
  const navigate = useNavigate();
  const [theme, setTheme] = useState("");
  const [jobId, setJobId] = useState(null);
  const [jobStatus, setJobStatus] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [stories, setStories] = useState([]);

  const loadStories = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/stories/`);
      setStories(response.data);
    } catch (e) {
      console.error("Failed to load stories", e);
    }
  };

  useEffect(() => {
    loadStories();
  }, []);

  useEffect(() => {
    let pollInterval;

    if (jobId && (jobStatus === "processing" || jobStatus === "pending")) {
      pollInterval = setInterval(() => {
        pollJobStatus(jobId);
      }, 5000);
    }

    return () => {
      if (pollInterval) {
        clearInterval(pollInterval);
      }
    };
  }, [jobId, jobStatus]);

  const generateStory = async (theme) => {
    setLoading(true);
    setError(null);
    setTheme(theme);

    try {
      const response = await axios.post(`${API_BASE_URL}/stories/create`, {
        theme,
      });
      const { job_id, status } = response.data;
      setJobId(job_id);
      setJobStatus(status);

      pollJobStatus(job_id);
    } catch (e) {
      setLoading(false);
      setError(`Failed to generate story: ${e.message}`);
    }
  };

  const pollJobStatus = async (id) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/jobs/${id}`);
      const { status, story_id, error: jobError } = response.data;
      setJobStatus(status);

      if (status === "completed" && story_id) {
        fetchStory(story_id);
      } else if (status === "failed" || jobError) {
        setError(jobError || "Failed to generate story");
        setLoading(false);
      }
    } catch (e) {
      if (e.response?.status != 404) {
        setError(`Failed to check story status: ${e.message}`);
        setLoading(false);
      }
    }
  };

  const fetchStory = async (id) => {
    try {
      setLoading(false);
      setJobStatus("completed");
      navigate(`/story/${id}`);
    } catch (e) {
      setError(`Failed to load story: ${e.message}`);
      setLoading(false);
    }
  };

  const handleDelete = async (id,e) => {
    e.stopPropagation();
    try {
      await axios.delete(`${API_BASE_URL}/stories/${id}`);
      loadStories();
    } catch (e) {
      console.error("Failed to delete story", e);
    }
  };

  const reset = () => {
    setJobId(null);
    setJobStatus(null);
    setError(null);
    setTheme("");
    setLoading(false);
  };

  return (
    <>
      <div className="story-generator">
        {error && (
          <div className="error-message">
            <p>{error}</p>
            <button onClick={reset}>Try Again</button>
          </div>
        )}
        {!jobId && !error && !loading && (
          <ThemeInput onSubmit={generateStory} />
        )}

        {loading && <LoadingStatus theme={theme} />}
      </div>
      <div className="story-list" style={{ marginTop: "20px" }}>
        <h2>Previously Generated Stories</h2>
        {stories.map((story) => (
          <div key={story.id} className="story-card" style={{ cursor: "pointer" }} onClick={() => fetchStory(story.id)}>
            <h4>{story.title}</h4>
            <p>{story.content}</p>
            <p>{story.created_at}</p>
            <hr />
            <div style={{display:"flex",justifyContent:"space-between",gap:"10px"}}>
              <button>Play</button>
              <button onClick={(e) => handleDelete(story.id, e)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export default StoryGenerator;
