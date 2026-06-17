const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM jobs ORDER BY id DESC'
        );

        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({
            error: 'Database error'
        });
    }
});

router.post('/', async (req, res) => {
    try {
        const {
            address_range,
            city,
            work_performed,
            workers,
            notes,
            completed_date
        } = req.body;

        const result = await pool.query(
            `
            INSERT INTO jobs (
                address_range,
                city,
                work_performed,
                workers,
                notes,
                completed_date
            )
            VALUES ($1,$2,$3,$4,$5,$6)
            RETURNING *
            `,
            [
                address_range,
                city,
                work_performed,
                workers,
                notes,
                completed_date
            ]
        );

        res.status(201).json(result.rows[0]);

    } catch (err) {
        console.error(err);
        res.status(500).json({
            error: 'Failed to create job'
        });
    }
});

router.get('/search', async (req, res) => {
    try {
        const { q } = req.query;

        //New code, not 100% sure on the functionality, but it should return an empty array if a query is missing, empty or just a bunch of spacing and shit
        if (!q || q.trim() === '') {
            return res.json([]);
        }

        const result = await pool.query(
            `
            SELECT *
            FROM jobs
            WHERE
                address_range ILIKE $1
                OR city ILIKE $1
                OR work_performed ILIKE $1
                OR workers ILIKE $1
                OR notes ILIKE $1
            ORDER BY id DESC
            `,
            [`%${q}%`]
        );

        res.json(result.rows);

    } catch (err) {
        console.error(err);
        res.status(500).json({
            error: 'Search failed'
        });
    }
});

// This route catches whatver number the user requests
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            'SELECT * FROM jobs WHERE id = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'Job not found'
            });
        }

        res.json(result.rows[0]);

    } catch (err) {
        console.error(err);
        res.status(500).json({
            error: 'Failed to fetch job'
        });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            'DELETE FROM jobs WHERE id = $1 RETURNING *',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'Job not found'
            });
        }

        res.json({
            message: 'Job deleted successfully',
            deletedJob: result.rows[0]
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            error: 'Failed to delete job'
        });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const {
            address_range,
            city,
            work_performed,
            workers,
            notes,
            completed_date
        } = req.body;

        const result = await pool.query(
            `
            UPDATE jobs
            SET
                address_range = $1,
                city = $2,
                work_performed = $3,
                workers = $4,
                notes = $5,
                completed_date = $6
            WHERE id = $7
            RETURNING *
            `,
            [
                address_range,
                city,
                work_performed,
                workers,
                notes,
                completed_date,
                id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'Job not found'
            });
        }

        res.json(result.rows[0]);

    } catch (err) {
        console.error(err);
        res.status(500).json({
            error: 'Failed to update job'
        });
    }
});
module.exports = router;