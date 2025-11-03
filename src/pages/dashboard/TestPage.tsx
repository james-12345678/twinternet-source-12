const TestPage = () => {
  console.log('TestPage component rendered');
  
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Test Page</h1>
      <p className="text-gray-600">
        This is a simple test page to verify dashboard routing is working.
      </p>
      <div className="mt-4 p-4 bg-blue-50 rounded-lg">
        <p className="text-sm">
          Current time: {new Date().toLocaleString()}
        </p>
      </div>
    </div>
  );
};

export default TestPage;
