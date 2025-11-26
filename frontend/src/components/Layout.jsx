import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Home, Plus, FileText } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { DateRangePicker } from 'react-date-range';
import todoService from '../services/todoService';

const Layout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [dateRange, setDateRange] = useState([
    {
      startDate: new Date(),
      endDate: new Date(),
      key: 'selection',
    },
  ]);
  const datePickerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (datePickerRef.current && !datePickerRef.current.contains(event.target)) {
        setShowDatePicker(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const generateReport = async () => {
    try {
      const startDate = dateRange[0].startDate.toLocaleDateString('en-CA');
      const endDate = dateRange[0].endDate.toLocaleDateString('en-CA');
      const reportBlob = await todoService.downloadTodoReport(startDate, endDate);
      const url = URL.createObjectURL(reportBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `todo-report-${startDate}-to-${endDate}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error generating report:', error);
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-column bg-light">
      {/* Header */}
      <header className="header-gradient shadow-sm" style={{ zIndex: 1 }}>
        <div className="container py-3">
          <div className="d-flex justify-content-between align-items-center">
            <Link to="/" className="text-decoration-none">
              <span className="h4 mb-0 logo-text">
                <i className="bi bi-check2-square me-2"></i>
                Todo Plan
              </span>
            </Link>
            <nav className="d-flex gap-2 align-items-center flex-wrap">
              {location.pathname !== '/' && (
                <Link to="/" className="btn btn-outline-info btn-sm" title="Home">
                  <Home size={16} className="d-none d-sm-inline" />
                  <span className="d-sm-none">Home</span>
                </Link>
              )}
              <button
                onClick={() => navigate('/add')}
                className="btn btn-outline-success btn-sm"
                title="Add Todo"
              >
                <Plus size={16} className="d-none d-sm-inline" />
                <span className="d-sm-none">Add</span>
              </button>
              <div className="position-relative" ref={datePickerRef}>
                <button
                  onClick={() => setShowDatePicker(!showDatePicker)}
                  className="btn btn-outline-info btn-sm"
                  title="Generate Report"
                >
                  <FileText size={16} className="d-none d-sm-inline" />
                  <span className="d-sm-none">Report</span>
                </button>
                {showDatePicker && (
                  <div
                    className={`position-absolute date-picker-dropdown ${
                      window.innerWidth < 576 ? 'date-picker-dropdown-mobile' : ''
                    }`}
                  >
                    <div className="card shadow">
                      <div className="card-body p-2">
                        <DateRangePicker
                          ranges={dateRange}
                          onChange={(item) => setDateRange([item.selection])}
                          showSelectionPreview={true}
                          moveRangeOnFirstSelection={false}
                          responsive={true}
                        />
                        <div className="d-flex justify-content-end mt-2">
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => {
                              generateReport();
                              setShowDatePicker(false);
                            }}
                          >
                            Generate
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow-1 py-2 py-md-4">
        <div className="container-fluid px-2 px-md-3">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
