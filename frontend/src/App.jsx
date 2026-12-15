
import { useEffect, useState } from "react";
import {
  Upload,
  FileText,
  Eye,
  RefreshCw,
  Cloud,
  CheckCircle,
  Clock,
  AlertCircle,
  Database,
  HardDrive,
  ArrowRight,
  FolderOpen,
  Globe,
  ShieldCheck,
  Layers
} from "lucide-react";

import "./App.css";

const API = import.meta.env.VITE_API_URL;

function App() {
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  // Fetch files from S3 through Node.js
  const fetchFiles = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API}/api/files`);

      if (!response.ok) {
        throw new Error("Unable to fetch files");
      }

      const data = await response.json();

      setFiles(data);

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Load files when application starts
  useEffect(() => {
    fetchFiles();
  }, []);

  // Upload selected file
  const handleUpload = async () => {
    if (!selectedFile) {
      setMessage("Please select a file first");
      return;
    }

    try {
      setUploading(true);
      setMessage("");

      const formData = new FormData();

      formData.append("file", selectedFile);

      const response = await fetch(
        `${API}/api/files/upload`,
        {
          method: "POST",
          body: formData
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message);
      }

      setMessage("File uploaded successfully!");

      setSelectedFile(null);

      document.getElementById("fileInput").value = "";

      await fetchFiles();

    } catch (error) {
      setMessage(error.message);
    } finally {
      setUploading(false);
    }
  };

  // Open file using a temporary URL
  const handleView = async (key) => {
    try {
      const response = await fetch(
        `${API}/api/files/view?key=${encodeURIComponent(key)}`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message);
      }

      window.open(result.url, "_blank", "noopener,noreferrer");

    } catch (error) {
      setMessage(error.message);
    }
  };

  // Display replication status
  const getStatus = (status) => {
    if (status === "COMPLETED") {
      return (
        <span className="status completed">
          <CheckCircle size={14} /> Replicated
        </span>
      );
    }

    if (status === "PENDING") {
      return (
        <span className="status pending">
          <Clock size={14} /> Pending
        </span>
      );
    }

    if (status === "FAILED") {
      return (
        <span className="status failed">
          <AlertCircle size={14} /> Failed
        </span>
      );
    }

    return (
      <span className="status unknown">
        <Clock size={14} /> Checking
      </span>
    );
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(2)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // Dashboard statistics derived from existing S3 data
  const totalFiles = files.length;

  const replicatedFiles = files.filter(
    (file) => file.replicationStatus === "COMPLETED"
  ).length;

  const pendingFiles = files.filter(
    (file) => file.replicationStatus === "PENDING"
  ).length;

  const totalStorage = files.reduce(
    (total, file) => total + Number(file.size || 0),
    0
  );

  return (
    <div className="app">

      {/* Header */}
      <header className="header">
        <div className="header-inner">

          <div className="brand">
            <div className="brand-icon">
              <Cloud size={29} strokeWidth={2} />
            </div>

            <div>
              <h2>Cloud<span>Vault</span></h2>
              <p>Cloud Storage Management</p>
            </div>
          </div>

          <div className="header-right">
            <div className="aws-label">
              <Layers size={16} />
              Amazon Web Services
            </div>

            <div className="header-divider"></div>

            <div className="profile-avatar">CV</div>
          </div>

        </div>
      </header>

      <main className="container">

        {/* Welcome Section */}
        <section className="welcome">
          <div>
            <div className="eyebrow">
              <Cloud size={15} />
              CLOUD STORAGE / OVERVIEW
            </div>

            <h1>Storage Dashboard</h1>

            <p>
              Manage your files and monitor cross-region
              replication in one place.
            </p>
          </div>

          <button
            className="refresh"
            onClick={fetchFiles}
            disabled={loading}
          >
            <RefreshCw
              size={17}
              className={loading ? "spin" : ""}
            />
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </section>

        {/* Dashboard Statistics */}
        <section className="stats-grid">

          <div className="stat-card">
            <div className="stat-top">
              <span>Total Files</span>
              <div className="stat-icon blue">
                <FolderOpen size={21} />
              </div>
            </div>

            <h2>{totalFiles}</h2>
            <p>Objects in source bucket</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Replicated Files</span>
              <div className="stat-icon green">
                <CheckCircle size={21} />
              </div>
            </div>

            <h2>{replicatedFiles}</h2>
            <p>Successfully replicated</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Pending Replication</span>
              <div className="stat-icon orange">
                <Clock size={21} />
              </div>
            </div>

            <h2>{pendingFiles}</h2>
            <p>Awaiting replication</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Total Storage</span>
              <div className="stat-icon purple">
                <HardDrive size={21} />
              </div>
            </div>

            <h2>{formatSize(totalStorage)}</h2>
            <p>Source file storage usage</p>
          </div>

        </section>

        {/* Replication Architecture */}
        <section className="replication-card">

          <div className="replication-heading">
            <div className="replication-title">
              <div className="small-icon">
                <Globe size={21} />
              </div>

              <div>
                <h3>Cross-Region Replication</h3>
                <p>Amazon S3 regional storage architecture</p>
              </div>
            </div>

            <span className="architecture-label">
              AWS S3
            </span>
          </div>

          <div className="replication-flow">

            <div className="region-box">
              <div className="bucket-icon">
                <Database size={26} />
              </div>

              <div className="region-details">
                <span className="region-type">
                  SOURCE BUCKET
                </span>

                <h3>Mumbai</h3>
                <p>Primary storage region</p>
              </div>
            </div>

            <div className="replication-connector">
              <span>Automatic replication</span>

              <div className="connector-line">
                <div></div>
                <ArrowRight size={23} />
              </div>

              <small>Cross-region transfer</small>
            </div>

            <div className="region-box destination">
              <div className="bucket-icon destination-icon">
                <Database size={26} />
              </div>

              <div className="region-details">
                <span className="region-type">
                  DESTINATION BUCKET
                </span>

                <h3>US East</h3>
                <p>Replica storage region</p>
              </div>
            </div>

          </div>

        </section>

        {/* Upload Section */}
        <section className="upload-card">

          <div className="card-heading">
            <div>
              <h2>Upload Files</h2>
              <p>Add a new file to your cloud storage.</p>
            </div>

            <div className="s3-tag">
              <Database size={15} />
              S3 Storage
            </div>
          </div>

          <div className="upload-zone">

            <div className="upload-icon">
              <Upload size={29} strokeWidth={1.8} />
            </div>

            <h3>Upload a file to CloudVault</h3>

            <p>
              Choose a file from your device to store
              in Amazon S3.
            </p>

            <input
              id="fileInput"
              className="file-input"
              type="file"
              onChange={(e) =>
                setSelectedFile(e.target.files[0] || null)
              }
            />

            <label
              htmlFor="fileInput"
              className="browse-button"
            >
              <FolderOpen size={17} />
              Browse Files
            </label>

            {selectedFile && (
              <div className="selected">
                <FileText size={22} />

                <div className="selected-info">
                  <strong>{selectedFile.name}</strong>
                  <span>{formatSize(selectedFile.size)}</span>
                </div>

                <CheckCircle
                  size={19}
                  className="selected-check"
                />
              </div>
            )}

            <button
              className="upload-button"
              onClick={handleUpload}
              disabled={uploading || !selectedFile}
            >
              {uploading ? (
                <RefreshCw size={18} className="spin" />
              ) : (
                <Upload size={18} />
              )}

              {uploading ? "Uploading..." : "Upload to Cloud"}
            </button>

          </div>

          <div className="upload-note">
            <ShieldCheck size={17} />

            <span>
              Files are uploaded to the source bucket
              and replicated according to your S3 configuration.
            </span>
          </div>

        </section>

        {/* Notification */}
        {message && (
          <div
            role="status"
            className={`message ${
              message === "File uploaded successfully!"
                ? "message-success"
                : "message-error"
            }`}
          >
            {message === "File uploaded successfully!" ? (
              <CheckCircle size={20} />
            ) : (
              <AlertCircle size={20} />
            )}

            <span>{message}</span>
          </div>
        )}

        {/* Stored Files */}
        <section className="files-section">

          <div className="section-heading">
            <div>
              <div className="files-title">
                <h2>Stored Files</h2>

                <span className="file-count">
                  {files.length}
                </span>
              </div>

              <p>
                View your stored objects and replication status.
              </p>
            </div>

            <div className="bucket-label">
              <Database size={15} />
              Mumbai Bucket
            </div>
          </div>

          {loading ? (
            <div className="empty">
              <RefreshCw size={30} className="spin" />
              <h3>Loading files</h3>
              <p>Retrieving objects from Amazon S3...</p>
            </div>
          ) : files.length === 0 ? (
            <div className="empty">
              <div className="empty-icon">
                <FolderOpen size={35} />
              </div>

              <h3>No files uploaded yet</h3>
              <p>Upload your first file to get started.</p>
            </div>
          ) : (
            <div className="table-wrapper">

              <table>
                <thead>
                  <tr>
                    <th>File Name</th>
                    <th>File Size</th>
                    <th>Replication Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {files.map((file) => (
                    <tr key={file.key}>

                      <td>
                        <div className="file-name">
                          <div className="file-icon">
                            <FileText size={21} />
                          </div>

                          <span title={file.key}>
                            {file.key}
                          </span>
                        </div>
                      </td>

                      <td className="file-size">
                        {formatSize(file.size)}
                      </td>

                      <td>
                        {getStatus(file.replicationStatus)}
                      </td>

                      <td>
                        <button
                          className="view-button"
                          onClick={() => handleView(file.key)}
                        >
                          <Eye size={16} />
                          View File
                        </button>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="table-footer">
                Showing {files.length} of {files.length} files
              </div>

            </div>
          )}

        </section>

        {/* Footer */}
        <footer>
          <div className="footer-brand">
            <Cloud size={19} />
            <strong>CloudVault</strong>
          </div>

          <p>
            Powered by Amazon S3 Cross-Region Replication
          </p>

          <span>Cloud Storage Dashboard</span>
        </footer>

      </main>
    </div>
  );
}

export default App;
