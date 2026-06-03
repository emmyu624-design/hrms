const Position = require('../models/Position');

exports.getPositions = async (req, res) => {
  try {
    const positions = await Position.findAll();
    res.json(positions);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error retrieving positions' });
  }
};

exports.getPositionById = async (req, res) => {
  try {
    const position = await Position.findById(req.params.id);
    if (!position) {
      return res.status(404).json({ message: 'Position not found' });
    }
    res.json(position);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error retrieving position details' });
  }
};

exports.createPosition = async (req, res) => {
  const { title, department_id, basic_salary } = req.body;
  if (!title || !basic_salary) {
    return res.status(400).json({ message: 'Position title and basic salary are required' });
  }

  try {
    const positionId = await Position.create({ title, department_id, basic_salary });
    res.status(201).json({
      message: 'Position created successfully',
      id: positionId
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error creating position' });
  }
};

exports.updatePosition = async (req, res) => {
  const { title, department_id, basic_salary } = req.body;
  const positionId = req.params.id;

  if (!title || !basic_salary) {
    return res.status(400).json({ message: 'Position title and basic salary are required' });
  }

  try {
    const position = await Position.findById(positionId);
    if (!position) {
      return res.status(404).json({ message: 'Position not found' });
    }

    const success = await Position.update(positionId, { title, department_id, basic_salary });
    if (success) {
      res.json({ message: 'Position updated successfully' });
    } else {
      res.status(400).json({ message: 'Failed to update position' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error updating position' });
  }
};

exports.deletePosition = async (req, res) => {
  try {
    const success = await Position.delete(req.params.id);
    if (success) {
      res.json({ message: 'Position deleted successfully' });
    } else {
      res.status(404).json({ message: 'Position not found' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error deleting position' });
  }
};
