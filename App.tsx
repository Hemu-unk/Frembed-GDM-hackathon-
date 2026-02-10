
import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { AssignmentList } from './components/AssignmentList';
import { SubmissionView } from './components/SubmissionView';
import { ResultView } from './components/ResultView';
import { AnalysisReview } from './components/AnalysisReview';
import { CodeReviewLab } from './components/CodeReviewLab';
import { Assignment, SubmissionResult, AnalysisSummary, VCDData } from './types';
import { ASSIGNMENTS } from './constants';
import { analyzeHDL, verifyLogic } from './AnalysisHeuristics';

const App: React.FC = () => {
  // Added 'lab' to current page state to support the Code Review Lab navigation
  const [currentPage, setCurrentPage] = useState<'list' | 'submit' | 'confirm' | 'result' | 'lab'>('list');
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [currentFiles, setCurrentFiles] = useState<{ name: string; content: string }[]>([]);
  const [analysisSummary, setAnalysisSummary] = useState<AnalysisSummary | null>(null);
  const [submissionResult, setSubmissionResult] = useState<SubmissionResult | null>(null);

  const handleSelectAssignment = (assignment: Assignment) => {
    setSelectedAssignment(assignment);
    setCurrentPage('submit');
  };

  const handleSubmit = (files: { name: string; content: string }[]) => {
    setCurrentFiles(files);
    const summary = analyzeHDL(files);
    setAnalysisSummary(summary);
    setCurrentPage('confirm');
  };

  const handleConfirmAnalysis = (updatedSummary: AnalysisSummary) => {
    // Verification / Autograding Step
    const tests = verifyLogic(currentFiles, selectedAssignment);

    // Mock VCD
    const mockVCD: VCDData = {
      maxTime: 100,
      signals: (updatedSummary.modules[0]?.ports || []).map(p => ({
        name: p.name,
        type: 'wire',
        size: parseInt(p.width) || 1,
        values: [
          { time: 0, value: '0' },
          { time: 10, value: '1' },
          { time: 50, value: '0' }
        ]
      }))
    };

    const result: SubmissionResult = {
      id: 'sub_' + Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      assignment_id: selectedAssignment?.id,
      top: updatedSummary.top_candidate || 'top_module',
      language: updatedSummary.primary_language || 'verilog',
      files: currentFiles,
      static_warnings: updatedSummary.static_warnings || [],
      test_results: tests,
      vcd: mockVCD
    };
    
    setSubmissionResult(result);
    setCurrentPage('result');
  };

  const handleRedo = () => {
    setCurrentPage('submit');
  };

  return (
    <Layout 
      onHome={() => setCurrentPage('list')} 
      // Fixed error: Added required onNavLab prop to Layout to support navigation to the Lab
      onNavLab={() => setCurrentPage('lab')}
      activePage={currentPage}
    >
      {currentPage === 'list' && (
        <AssignmentList assignments={ASSIGNMENTS} onSelect={handleSelectAssignment} />
      )}
      {currentPage === 'submit' && selectedAssignment && (
        <SubmissionView 
          assignment={selectedAssignment} 
          onSubmit={handleSubmit} 
          onBack={() => setCurrentPage('list')} 
          initialFiles={currentFiles.length > 0 ? currentFiles : undefined}
        />
      )}
      {currentPage === 'confirm' && analysisSummary && (
        <AnalysisReview 
          summary={analysisSummary} 
          onConfirm={handleConfirmAnalysis} 
          onBack={() => setCurrentPage('submit')} 
        />
      )}
      {currentPage === 'result' && submissionResult && (
        <ResultView result={submissionResult} onBack={() => setCurrentPage('list')} onRedo={handleRedo} />
      )}
      {/* Render the Code Review Lab when requested by user */}
      {currentPage === 'lab' && (
        <CodeReviewLab onSubmit={handleSubmit} />
      )}
    </Layout>
  );
};

export default App;
