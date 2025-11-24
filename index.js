const { pool } = require('./config.js');
const express = require('express')
const cors = require('cors')

const app = express()

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cors())

const getAlunos = async (request, response) => {
    try {
        const { rows } = await pool.query(`SELECT * FROM alunos `);
        return response.status(200).json(rows);
    } catch (err) {
        return response.status(400).json({
            status: 'error',
            message: 'Erro ao consultar os alunos: ' + err
        })
    }
}

const addAlunos = async (request, response) => {
    try {
        const { nome, data_nascimento, email, sexo } = request.body;
        const results = await pool.query(`INSERT INTO alunos(nome, data_nascimento, email, sexo) VALUES ($1, $2, $3, $4) RETURNING id, nome, data_nascimento, email, sexo `,
            [nome, data_nascimento, email, sexo]);

        const linhaInserida = results.rows[0];
        return response.status(200).json(
            {
                status: 'success',
                message: 'Aluno cadastrado com sucesso!',
                objeto: linhaInserida
            })

    } catch (err) {
        return response.status(400).json({
            status: 'error',
            message: 'Erro ao consultar os alunos: ' + err
        })
    }
}

const updateAluno = async (request, response) => {
    try {
        const { id, nome, data_nascimento, email, sexo } = request.body;
        const results = await pool.query(`UPDATE alunos SET nome=$2, data_nascimento=$3, email=$4, sexo=$5 WHERE id=$1 RETURNING id, nome, data_nascimento, email, sexo`,
            [id, nome, data_nascimento, email, sexo]);

        const linhaAlterada = results.rows[0];
        return response.status(200).json(
            {
                status: 'success',
                message: 'Aluno alterado com sucesso!',
                objeto: linhaAlterada
            }
        );


    } catch (error) {
        return response.status(400).json(
            {
                status: 'error',
                message: "Erro ao alterar o aluno: " + error
            }
        );

    }

}

const getAlunoPorCodigo = async (request, response) => {
    const id = parseInt(request.params.id);
    try {
        const results = await pool.query(`SELECT id, nome, data_nascimento, email, sexo FROM alunos WHERE id=$1`, [id]);

        if (results.rowCount == 0) {
            return response.status(400).json({
                status: 'error',
                message: `Nenhum registro encontrado com o id ${id}`
            })
        } else {
            const aluno = results.rows[0];
            return response.status(200).json({ aluno })
        }

    } catch (error) {
        return response.status(400).json({
            status: 'error',
            message: error.message
        })

    }
}
const deleteAluno = async (request, response) => {
    const id = parseInt(request.params.id);
    try {
        const results = await pool.query(`DELETE FROM alunos WHERE id =$1`, [id]);

        if (results.rowCount == 0) {
            return response.status(400).json({
                status: 'error',
                message: `Nenhum, registro encontrado com o id ${id} para ser removido`
            });

        } else {
            return response.status(200).json({
                status: 'sucess',
                message: 'Aluno removido com sucesso'
            })
        }
    } catch (error) {

        return response.status(400).json({
            status: 'error',
            message: 'error'
        })
    }
}

app.route('/alunos')
    .put(updateAluno)
    .post(addAlunos)
    .get(getAlunos);

app.route('/alunos/:id')
    .get(getAlunoPorCodigo)
    .delete(deleteAluno);
    
app.listen(3002, () => {
    console.log("Servidor rodando.....")
}) 